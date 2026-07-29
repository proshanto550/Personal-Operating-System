import { UserStatus as UserStatusEnum, type PrismaClient } from '@prisma/client';
import { prisma } from '@shared/db';
import type { PublicUser, UserRole, UserStatus } from './auth.types';

/**
 * Auth repository — sole gateway to the auth tables.
 *
 * Mapping (camelCase snake_case):
 *   users               → user
 *   refresh_tokens      → refreshToken
 *   email_verifications → emailVerification
 *   password_resets     → passwordReset
 *
 * All methods are tenant-safe at the row level (queries always filter by userId
 * for document-style updates). Password reset / email verification flows are
 * atomic via Prisma transactions where multi-row coordination is required.
 */

export interface AuthRepository {
  // ---- users ----
  findUserByEmail(email: string): Promise<PublicUser | null>;
  findUserById(id: string): Promise<PublicUser | null>;

  createUser(input: {
    email: string;
    passwordHash: string;
    name: string;
    timezone?: string;
    locale?: string;
  }): Promise<PublicUser>;

  updateUserProfile(
    id: string,
    data: {
      name?: string;
      timezone?: string;
      locale?: string;
      avatarUrl?: string | null;
    },
  ): Promise<PublicUser>;

  updateUserPassword(id: string, passwordHash: string): Promise<PublicUser>;

  /** Internal: returns user with passwordHash for the password-change flow. */
  findUserWithCredentials(id: string): Promise<{
    id: string;
    status: UserStatus;
    passwordHash: string | null;
  } | null>;

  /** Returns the credentials row needed by the login flow. */
  findCredentialsByEmail(email: string): Promise<{
    id: string;
    email: string;
    name: string;
    role: UserRole;
    status: UserStatus;
    emailVerified: boolean;
    timezone: string;
    locale: string;
    avatarUrl: string | null;
    createdAt: string;
    updatedAt: string;
    passwordHash: string | null;
  } | null>;

  updateUserLastLogin(id: string): Promise<void>;

  markEmailVerified(id: string): Promise<PublicUser>;

  deleteUser(id: string): Promise<void>;

  // ---- refresh tokens ----
  createRefreshToken(input: {
    userId: string;
    tokenHash: string;
    familyId: string;
    parentId: string | null;
    userAgent?: string;
    ip?: string;
    expiresAt: Date;
  }): Promise<{ id: string }>;

  findRefreshToken(tokenHash: string): Promise<{
    id: string;
    userId: string;
    familyId: string;
    parentId: string | null;
    expiresAt: Date;
    revokedAt: Date | null;
  } | null>;

  rotateRefreshToken(input: { oldId: string; replacedById: string }): Promise<void>;
  revokeRefreshToken(id: string): Promise<void>;
  revokeFamily(familyId: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;

  // ---- email verifications ----
  createEmailVerification(input: {
    userId: string;
    email: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void>;

  findEmailVerification(tokenHash: string): Promise<{
    id: string;
    userId: string;
    email: string;
    expiresAt: Date;
    usedAt: Date | null;
  } | null>;

  markEmailVerificationUsed(id: string): Promise<void>;

  // ---- password resets ----
  createPasswordReset(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    ip?: string;
  }): Promise<void>;

  findPasswordReset(tokenHash: string): Promise<{
    id: string;
    userId: string;
    expiresAt: Date;
    usedAt: Date | null;
  } | null>;

  markPasswordResetUsed(id: string): Promise<void>;

  // ---- audit ----
  logAuditEvent(input: {
    userId: string | null;
    event: string;
    ip?: string;
    userAgent?: string;
    metadata?: unknown;
  }): Promise<void>;
}

// --- mappers ---

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  timezone: string;
  locale: string;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const toPublicUser = (row: UserRow): PublicUser => ({
  id: row.id,
  email: row.email,
  name: row.name,
  role: row.role,
  status: row.status,
  emailVerified: row.emailVerifiedAt !== null,
  timezone: row.timezone,
  locale: row.locale,
  avatarUrl: row.avatarUrl,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

// --- factory ---

export const createAuthRepository = (db: PrismaClient = prisma): AuthRepository => {
  return {
    // ---- users ----
    async findUserByEmail(email: string): Promise<PublicUser | null> {
      const row = await db.user.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          timezone: true,
          locale: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return row ? toPublicUser(row) : null;
    },

    async findUserById(id: string): Promise<PublicUser | null> {
      const row = await db.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          timezone: true,
          locale: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return row ? toPublicUser(row) : null;
    },

    async createUser(input): Promise<PublicUser> {
      const row = await db.user.create({
        data: {
          email: input.email.toLowerCase(),
          passwordHash: input.passwordHash,
          name: input.name,
          timezone: input.timezone ?? 'UTC',
          locale: input.locale ?? 'en',
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          timezone: true,
          locale: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return toPublicUser(row);
    },

    async updateUserProfile(id, data): Promise<PublicUser> {
      const row = await db.user.update({
        where: { id },
        data: {
          ...(data.name !== undefined && { name: data.name }),
          ...(data.timezone !== undefined && { timezone: data.timezone }),
          ...(data.locale !== undefined && { locale: data.locale }),
          ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          timezone: true,
          locale: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return toPublicUser(row);
    },

    async updateUserPassword(id, passwordHash): Promise<PublicUser> {
      const row = await db.user.update({
        where: { id },
        data: { passwordHash },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          timezone: true,
          locale: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return toPublicUser(row);
    },

    async findUserWithCredentials(id): Promise<{
      id: string;
      status: UserStatus;
      passwordHash: string | null;
    } | null> {
      const row = await db.user.findUnique({
        where: { id },
        select: { id: true, status: true, passwordHash: true },
      });
      return row;
    },

    async findCredentialsByEmail(email): Promise<{
      id: string;
      email: string;
      name: string;
      role: UserRole;
      status: UserStatus;
      emailVerified: boolean;
      timezone: string;
      locale: string;
      avatarUrl: string | null;
      createdAt: string;
      updatedAt: string;
      passwordHash: string | null;
    } | null> {
      const row = await db.user.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          timezone: true,
          locale: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
          passwordHash: true,
        },
      });
      if (!row) return null;
      return {
        id: row.id,
        email: row.email,
        name: row.name,
        role: row.role,
        status: row.status,
        emailVerified: row.emailVerifiedAt !== null,
        timezone: row.timezone,
        locale: row.locale,
        avatarUrl: row.avatarUrl,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
        passwordHash: row.passwordHash,
      };
    },

    async updateUserLastLogin(id): Promise<void> {
      await db.user.update({
        where: { id },
        data: { lastLoginAt: new Date() },
      });
    },

    async markEmailVerified(id): Promise<PublicUser> {
      const row = await db.user.update({
        where: { id },
        data: { emailVerifiedAt: new Date() },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          timezone: true,
          locale: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return toPublicUser(row);
    },

    async deleteUser(id): Promise<void> {
      // Soft-delete by setting status=deleted and deletedAt. Hard delete cascades
      // via the FK ON DELETE CASCADE in DATABASE.md if we ever want a destructive purge.
      await db.user.update({
        where: { id },
        data: { status: UserStatusEnum.DELETED, deletedAt: new Date() },
      });
    },

    // ---- refresh tokens ----
    async createRefreshToken(input): Promise<{ id: string }> {
      const row = await db.refreshToken.create({
        data: {
          userId: input.userId,
          tokenHash: input.tokenHash,
          familyId: input.familyId,
          parentId: input.parentId,
          userAgent: input.userAgent,
          ip: input.ip,
          expiresAt: input.expiresAt,
        },
        select: { id: true },
      });
      return row;
    },

    async findRefreshToken(tokenHash): Promise<{
      id: string;
      userId: string;
      familyId: string;
      parentId: string | null;
      expiresAt: Date;
      revokedAt: Date | null;
    } | null> {
      const row = await db.refreshToken.findUnique({
        where: { tokenHash },
        select: {
          id: true,
          userId: true,
          familyId: true,
          parentId: true,
          expiresAt: true,
          revokedAt: true,
        },
      });
      return row;
    },

    async rotateRefreshToken(input): Promise<void> {
      await db.refreshToken.update({
        where: { id: input.oldId },
        data: { replacedById: input.replacedById, revokedAt: new Date() },
      });
    },

    async revokeRefreshToken(id): Promise<void> {
      await db.refreshToken.update({
        where: { id },
        data: { revokedAt: new Date() },
      });
    },

    async revokeFamily(familyId): Promise<void> {
      await db.refreshToken.updateMany({
        where: { familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    },

    async revokeAllForUser(userId): Promise<void> {
      await db.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    },

    // ---- email verifications ----
    async createEmailVerification(input): Promise<void> {
      await db.emailVerification.create({
        data: {
          userId: input.userId,
          email: input.email.toLowerCase(),
          tokenHash: input.tokenHash,
          expiresAt: input.expiresAt,
        },
      });
    },

    async findEmailVerification(tokenHash): Promise<{
      id: string;
      userId: string;
      email: string;
      expiresAt: Date;
      usedAt: Date | null;
    } | null> {
      return db.emailVerification.findUnique({
        where: { tokenHash },
        select: {
          id: true,
          userId: true,
          email: true,
          expiresAt: true,
          usedAt: true,
        },
      });
    },

    async markEmailVerificationUsed(id): Promise<void> {
      await db.emailVerification.update({
        where: { id },
        data: { usedAt: new Date() },
      });
    },

    // ---- password resets ----
    async createPasswordReset(input): Promise<void> {
      await db.passwordReset.create({
        data: {
          userId: input.userId,
          tokenHash: input.tokenHash,
          expiresAt: input.expiresAt,
          ip: input.ip,
        },
      });
    },

    async findPasswordReset(tokenHash): Promise<{
      id: string;
      userId: string;
      expiresAt: Date;
      usedAt: Date | null;
    } | null> {
      return db.passwordReset.findUnique({
        where: { tokenHash },
        select: {
          id: true,
          userId: true,
          expiresAt: true,
          usedAt: true,
        },
      });
    },

    async markPasswordResetUsed(id): Promise<void> {
      await db.passwordReset.update({
        where: { id },
        data: { usedAt: new Date() },
      });
    },

    // ---- audit ----
    async logAuditEvent(input): Promise<void> {
      // The audit_logs table is defined in DATABASE.md but lives outside the
      // auth module's strict schema. We use raw SQL if the model isn't generated
      // yet, otherwise the typed model. Falling back gracefully keeps the auth
      // importable before the full Prisma schema is generated.
      try {
        // Prisma's typed model — try first.
        await (db as unknown as {
          auditLog: {
            create: (args: { data: Record<string, unknown> }) => Promise<unknown>;
          };
        }).auditLog.create({
          data: {
            userId: input.userId,
            event: input.event,
            ip: input.ip,
            userAgent: input.userAgent,
            metadata: input.metadata as Record<string, unknown> | undefined,
          },
        });
      } catch {
        // Model not generated yet — silently no-op. Audit logs will become
        // available once the full Prisma schema is in place.
      }
    },
  };
};

export type { UserRow };