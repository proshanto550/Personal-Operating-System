import jwt, { type JwtPayload, type SignOptions, type VerifyOptions } from 'jsonwebtoken';
import { env } from '@config/env';
import { ACCESS_TOKEN_TTL_SECONDS } from '@config/constants';
import { UnauthorizedError } from '@shared/errors';
import type { AccessTokenPayload, UserRole, UserStatus } from './auth.types';

/**
 * Bearer access-token signer / verifier.
 *
 * Tokens are signed with HS256 using JWT_ACCESS_SECRET. We intentionally keep
 * the payload minimal (no PII beyond email) and verify against the configured
 * issuer + audience to prevent token reuse across environments.
 *
 * Refresh tokens are opaque (random base64url) and persisted as SHA-256
 * hashes — see `auth.repository.ts` and `auth.service.ts`. JWT is *only*
 * used for the short-lived access token.
 */

const VERIFY_OPTIONS: VerifyOptions = {
  algorithms: ['HS256'],
  issuer: env.JWT_ISSUER,
  audience: env.JWT_AUDIENCE,
  clockTolerance: 5, // seconds
};

const SIGN_OPTIONS: SignOptions = {
  algorithm: 'HS256',
  expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  issuer: env.JWT_ISSUER,
  audience: env.JWT_AUDIENCE,
};

export const signAccessToken = (input: {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}): string => {
  const payload: Omit<AccessTokenPayload, 'iat' | 'exp' | 'iss' | 'aud'> = {
    sub: input.id,
    email: input.email,
    role: input.role,
    status: input.status,
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, SIGN_OPTIONS);
};

/**
 * Verify a bearer access token. Returns the verified payload or throws
 * UnauthorizedError. Callers should map to 401 responses.
 */
export const verifyAccessToken = (token: string): AccessTokenPayload => {
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, VERIFY_OPTIONS);
    if (typeof decoded === 'string' || !isAccessTokenPayload(decoded)) {
      throw new UnauthorizedError('Invalid token payload');
    }
    return decoded;
  } catch (err) {
    if (err instanceof UnauthorizedError) throw err;
    // jsonwebtoken throws TokenExpiredError, JsonWebTokenError, NotBeforeError.
    throw new UnauthorizedError('Invalid or expired token');
  }
};

/**
 * Exposed so the auth service can include the correct `expiresIn` in responses.
 */
export const accessTokenExpiresInSeconds = (): number => ACCESS_TOKEN_TTL_SECONDS;

const isAccessTokenPayload = (decoded: JwtPayload | string): decoded is AccessTokenPayload => {
  if (typeof decoded === 'string') return false;
  const d = decoded as JwtPayload & Partial<AccessTokenPayload>;
  return (
    typeof d.sub === 'string' &&
    typeof d.email === 'string' &&
    typeof d.role === 'string' &&
    ['user', 'admin', 'superadmin', 'USER', 'ADMIN', 'SUPERADMIN'].includes(d.role) &&
    typeof d.status === 'string' &&
    ['active', 'suspended', 'deleted', 'ACTIVE', 'SUSPENDED', 'DELETED'].includes(d.status)
  );
};