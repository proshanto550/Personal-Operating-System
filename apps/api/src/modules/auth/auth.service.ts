import bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { env } from '@config/env';
import { REFRESH_TOKEN_TTL_SECONDS } from '@config/constants';
import {
  ConflictError,
  NotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
  ValidationError,
} from '@shared/errors';
import { logger } from '@shared/logger';
import { generateOpaqueToken, sha256 } from '@utils/crypto';
import { accessTokenExpiresInSeconds, signAccessToken } from './jwt.service';
import { isLocked, recordFailedAttempt, resetFailedAttempts } from './auth.lockout';
import type { AuthRepository } from './auth.repository';
import type { AuthTokens, AuthenticatedSession, PublicUser } from './auth.types';

/**
 * Auth service — all business rules for identity & access.
 *
 * Design notes:
 *  - Refresh tokens are opaque (32 random bytes, base64url). Only the SHA-256
 *    hash is persisted. This matches ARCHITECTURE.md and RFC 8725 §3.6.
 *  - Rotation chain `family_id` lets us detect refresh-token theft: if a token
 *    is presented after `revokedAt` is set, we revoke the entire family.
 *  - Password comparison is always done (even when the user is missing) so
 *    login latency doesn't leak account existence.
 *  - Forgot-password is timing-safe: a bcrypt compare runs regardless of
 *    whether the email exists, then we always return OK.
 *  - All state-changing actions write an audit event.
 */

export interface AuthService {
  register(input: {
    email: string;
    password: string;
    name: string;
    timezone?: string;
    locale?: string;
  }): Promise<{ user: PublicUser; tokens: AuthTokens }>;

  login(input: {
    email: string;
    password: string;
    userAgent?: string;
    ip?: string;
  }): Promise<AuthenticatedSession>;

  refresh(input: {
    refreshToken: string;
    userAgent?: string;
    ip?: string;
  }): Promise<{ user: PublicUser; tokens: AuthTokens }>;

  logout(input: { refreshToken: string }): Promise<void>;
  logoutAll(userId: string): Promise<void>;

  requestPasswordReset(input: { email: string; ip?: string }): Promise<void>;
  performPasswordReset(input: { token: string; newPassword: string; ip?: string }): Promise<void>;
  verifyEmail(input: { token: string }): Promise<void>;

  getMe(userId: string): Promise<PublicUser>;
  updateProfile(
    userId: string,
    data: {
      name?: string;
      timezone?: string;
      locale?: string;
      avatarUrl?: string | null;
    },
  ): Promise<PublicUser>;
  changePassword(input: {
    userId: string;
    currentPassword: string;
    newPassword: string;
  }): Promise<void>;
}

interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
  familyId: string;
  parentId: string | null;
  refreshTokenId: string;
}

export const createAuthService = (repo: AuthRepository): AuthService => {
  /**
   * Issue a fresh access token + opaque refresh token pair.
   * If `parentId` is provided, the caller is rotating — the new token shares
   * the same family and is linked to its parent.
   */
  const issueTokens = async (input: {
    user: PublicUser;
    familyId?: string;
    parentId?: string | null;
    userAgent?: string;
    ip?: string;
  }): Promise<{ tokens: AuthTokens; issued: IssuedTokens }> => {
    const accessToken = signAccessToken({
      id: input.user.id,
      email: input.user.email,
      role: input.user.role,
      status: input.user.status,
    });

    const opaqueRefresh = generateOpaqueToken(48); // 64-char base64url
    const tokenHash = sha256(opaqueRefresh);
    const refreshTokenId = randomUUID();
    const familyId = input.familyId ?? randomUUID();
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000);

    await repo.createRefreshToken({
      userId: input.user.id,
      tokenHash,
      familyId,
      parentId: input.parentId ?? null,
      userAgent: input.userAgent,
      ip: input.ip,
      expiresAt,
    });

    return {
      tokens: {
        accessToken,
        refreshToken: opaqueRefresh,
        expiresIn: accessTokenExpiresInSeconds(),
      },
      issued: {
        accessToken,
        refreshToken: opaqueRefresh,
        familyId,
        parentId: input.parentId ?? null,
        refreshTokenId,
      },
    };
  };

  /**
   * Queue an email-verification link. Best-effort — failures are logged but
   * don't break the registration flow. A real mailer will replace this stub.
   */
  const queueEmailVerification = async (user: PublicUser): Promise<void> => {
    const opaque = generateOpaqueToken(32);
    const tokenHash = sha256(opaque);
    const expiresAt = new Date(Date.now() + env.AUTH_EMAIL_VERIFICATION_TTL_SECONDS * 1000);

    await repo.createEmailVerification({
      userId: user.id,
      email: user.email,
      tokenHash,
      expiresAt,
    });

    const link = `${env.WEB_URL ?? env.APP_URL ?? ''}/auth/verify-email?token=${encodeURIComponent(opaque)}`;
    logger.info({ userId: user.id, email: user.email, link }, 'email_verification.queued');
  };

  const queuePasswordReset = async (user: PublicUser, ip?: string): Promise<void> => {
    const opaque = generateOpaqueToken(32);
    const tokenHash = sha256(opaque);
    const expiresAt = new Date(Date.now() + env.AUTH_PASSWORD_RESET_TTL_SECONDS * 1000);

    await repo.createPasswordReset({
      userId: user.id,
      tokenHash,
      expiresAt,
      ip,
    });

    const link = `${env.WEB_URL ?? env.APP_URL ?? ''}/auth/reset-password?token=${encodeURIComponent(opaque)}`;
    logger.info({ userId: user.id, email: user.email, link }, 'password_reset.queued');
  };

  return {
    // -------------------------------------------------------------------------
    // register
    // -------------------------------------------------------------------------
    async register(input) {
      const existing = await repo.findUserByEmail(input.email);
      if (existing) {
        // Generic message — don't leak account existence.
        throw new ConflictError('Unable to register with provided credentials');
      }

      const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_COST);
      const user = await repo.createUser({
        email: input.email,
        passwordHash,
        name: input.name,
        timezone: input.timezone,
        locale: input.locale,
      });

      // Fire-and-forget verification email.
      queueEmailVerification(user).catch((err) =>
        logger.error({ err, userId: user.id }, 'email_verification.failed'),
      );

      // Issue tokens so the user is signed in immediately.
      const { tokens } = await issueTokens({ user, userAgent: undefined, ip: undefined });

      await repo.logAuditEvent({ userId: user.id, event: 'auth.register' });

      return { user, tokens };
    },

    // -------------------------------------------------------------------------
    // login
    // -------------------------------------------------------------------------
    async login(input) {
      const email = input.email.toLowerCase();
      const lockKey = email;

      const locked = await isLocked(lockKey);
      if (locked) {
        throw new TooManyRequestsError('Too many failed attempts. Try again later.');
      }

      const user = await repo.findCredentialsByEmail(email);

      // Always run a bcrypt compare to keep timing constant. When the user is
      // missing we still hash and compare against a dummy hash so the wall-clock
      // cost is similar to a real check.
      const dummyHash =
        '$2b$12$0000000000000000000000.0000000000000000000000000000000000000';
      const passwordHash = user?.passwordHash ?? dummyHash;
      const passwordOk = await bcrypt.compare(input.password, passwordHash);

      if (!user || !passwordOk) {
        const { locked: nowLocked } = await recordFailedAttempt(lockKey);
        if (nowLocked) {
          await repo.logAuditEvent({
            userId: user?.id ?? null,
            event: 'auth.login.locked',
            ip: input.ip,
            userAgent: input.userAgent,
          });
          throw new TooManyRequestsError('Too many failed attempts. Try again later.');
        }
        throw new UnauthorizedError('Invalid email or password');
      }

      if (user.status !== 'ACTIVE') {
        await repo.logAuditEvent({
          userId: user.id,
          event: 'auth.login.inactive',
          metadata: { status: user.status },
          ip: input.ip,
          userAgent: input.userAgent,
        });
        throw new UnauthorizedError('Account is not active');
      }

      await resetFailedAttempts(lockKey);
      await repo.updateUserLastLogin(user.id);

      const { tokens } = await issueTokens({
        user,
        userAgent: input.userAgent,
        ip: input.ip,
      });

      await repo.logAuditEvent({
        userId: user.id,
        event: 'auth.login',
        ip: input.ip,
        userAgent: input.userAgent,
      });

      return { user, tokens, session: { user, tokens } };
    },

    // -------------------------------------------------------------------------
    // refresh
    // -------------------------------------------------------------------------
    async refresh(input) {
      const tokenHash = sha256(input.refreshToken);
      const stored = await repo.findRefreshToken(tokenHash);

      if (!stored) {
        // Token not found at all — could be a forged attempt. Force a bcrypt
        // compare to keep timing constant-ish.
        await bcrypt.compare(input.refreshToken, '$2b$12$0000000000000000000000.000000');
        throw new UnauthorizedError('Invalid refresh token');
      }

      // Reuse detection: if the token is already revoked, attacker (or
      // misbehaving client) is replaying a used token. Revoke the entire
      // family and force re-login.
      if (stored.revokedAt !== null) {
        await repo.revokeFamily(stored.familyId);
        await repo.logAuditEvent({
          userId: stored.userId,
          event: 'auth.refresh.reuse',
          metadata: { familyId: stored.familyId },
          ip: input.ip,
          userAgent: input.userAgent,
        });
        logger.warn(
          { userId: stored.userId, familyId: stored.familyId },
          'auth.refresh.token_reuse_detected',
        );
        throw new UnauthorizedError(
          'Refresh token reuse detected — all sessions revoked',
        );
      }

      if (stored.expiresAt.getTime() <= Date.now()) {
        throw new UnauthorizedError('Refresh token expired');
      }

      const user = await repo.findUserById(stored.userId);
      if (!user || user.status !== 'ACTIVE') {
        await repo.revokeFamily(stored.familyId);
        throw new UnauthorizedError('User is not active');
      }

      // Pre-create the new refresh-token row so we can close the rotation
      // atomically (parent → child link).
      const opaqueRefresh = generateOpaqueToken(48);
      const newTokenHash = sha256(opaqueRefresh);
      const newExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000);

      const created = await repo.createRefreshToken({
        userId: user.id,
        tokenHash: newTokenHash,
        familyId: stored.familyId,
        parentId: stored.id,
        userAgent: input.userAgent,
        ip: input.ip,
        expiresAt: newExpiresAt,
      });

      await repo.rotateRefreshToken({ oldId: stored.id, replacedById: created.id });

      const accessToken = signAccessToken({
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
      });

      await repo.logAuditEvent({
        userId: user.id,
        event: 'auth.refresh',
        ip: input.ip,
        userAgent: input.userAgent,
      });

      return {
        user,
        tokens: {
          accessToken,
          refreshToken: opaqueRefresh,
          expiresIn: accessTokenExpiresInSeconds(),
        },
      };
    },

    // -------------------------------------------------------------------------
    // logout
    // -------------------------------------------------------------------------
    async logout(input) {
      const tokenHash = sha256(input.refreshToken);
      const stored = await repo.findRefreshToken(tokenHash);
      if (!stored) {
        // Idempotent — already gone.
        return;
      }
      await repo.revokeRefreshToken(stored.id);
      await repo.logAuditEvent({
        userId: stored.userId,
        event: 'auth.logout',
      });
    },

    async logoutAll(userId) {
      await repo.revokeAllForUser(userId);
      await repo.logAuditEvent({ userId, event: 'auth.logout_all' });
    },

    // -------------------------------------------------------------------------
    // forgot / reset password
    // -------------------------------------------------------------------------
    async requestPasswordReset(input) {
      const email = input.email.toLowerCase();
      const user = await repo.findUserByEmail(email);

      // Constant-time: run a bcrypt compare regardless of user existence.
      const dummyHash =
        '$2b$12$0000000000000000000000.0000000000000000000000000000000000000';
      await bcrypt.compare(input.email, dummyHash);

      if (user && user.status === 'ACTIVE') {
        queuePasswordReset(user, input.ip).catch((err) =>
          logger.error({ err, userId: user.id }, 'password_reset.queue_failed'),
        );
        await repo.logAuditEvent({
          userId: user.id,
          event: 'auth.password_reset_requested',
          ip: input.ip,
        });
      }
      // Always return OK — caller treats 204 identically.
    },

    async performPasswordReset(input) {
      const tokenHash = sha256(input.token);
      const stored = await repo.findPasswordReset(tokenHash);

      if (!stored || stored.usedAt !== null || stored.expiresAt.getTime() <= Date.now()) {
        throw new ValidationError('Invalid or expired reset token');
      }

      const user = await repo.findUserById(stored.userId);
      if (!user || user.status === 'DELETED') {
        throw new ValidationError('Invalid or expired reset token');
      }

      const passwordHash = await bcrypt.hash(input.newPassword, env.BCRYPT_COST);
      await repo.updateUserPassword(user.id, passwordHash);
      await repo.markPasswordResetUsed(stored.id);

      // Force re-login everywhere.
      await repo.revokeAllForUser(user.id);

      await repo.logAuditEvent({
        userId: user.id,
        event: 'auth.password_reset_completed',
        ip: input.ip,
      });
    },

    // -------------------------------------------------------------------------
    // verify email
    // -------------------------------------------------------------------------
    async verifyEmail(input) {
      const tokenHash = sha256(input.token);
      const stored = await repo.findEmailVerification(tokenHash);

      if (!stored || stored.usedAt !== null || stored.expiresAt.getTime() <= Date.now()) {
        throw new ValidationError('Invalid or expired verification token');
      }

      const user = await repo.findUserById(stored.userId);
      if (!user || user.status === 'DELETED') {
        throw new ValidationError('Invalid or expired verification token');
      }

      await repo.markEmailVerified(user.id);
      await repo.markEmailVerificationUsed(stored.id);
      await repo.logAuditEvent({ userId: user.id, event: 'auth.email_verified' });
    },

    // -------------------------------------------------------------------------
    // profile
    // -------------------------------------------------------------------------
    async getMe(userId) {
      const user = await repo.findUserById(userId);
      if (!user || user.status === 'DELETED') {
        throw new NotFoundError('User');
      }
      return user;
    },

    async updateProfile(userId, data) {
      const user = await repo.findUserById(userId);
      if (!user || user.status === 'DELETED') {
        throw new NotFoundError('User');
      }
      const updated = await repo.updateUserProfile(userId, data);
      await repo.logAuditEvent({ userId, event: 'auth.profile_updated' });
      return updated;
    },

    async changePassword(input) {
      const userRecord = await repo.findUserWithCredentials(input.userId);
      if (!userRecord || userRecord.status === 'DELETED') {
        throw new NotFoundError('User');
      }

      const currentOk = await bcrypt.compare(
        input.currentPassword,
        userRecord.passwordHash ?? '$2b$12$0000000000000000000000.000000',
      );
      if (!currentOk) {
        throw new UnauthorizedError('Current password is incorrect');
      }

      const passwordHash = await bcrypt.hash(input.newPassword, env.BCRYPT_COST);
      await repo.updateUserPassword(input.userId, passwordHash);

      // Invalidate all sessions on password change.
      await repo.revokeAllForUser(input.userId);
      await repo.logAuditEvent({
        userId: input.userId,
        event: 'auth.password_changed',
      });
    },
  };
};
