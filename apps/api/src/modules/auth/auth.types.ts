/**
 * Internal types for the auth module.
 *
 * Role and status are re-exported from the generated Prisma client so the
 * whole codebase shares one source of truth.
 */

import { UserRole as PrismaUserRole, UserStatus as PrismaUserStatus } from '@prisma/client';

export type UserRole = PrismaUserRole;
export type UserStatus = PrismaUserStatus;

export interface PublicUser {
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
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthenticatedSession {
  user: PublicUser;
  tokens: AuthTokens;
}

/**
 * Payload encoded inside the access JWT. Keep minimal — only what authorize() needs.
 * `status` is included so middleware can reject deactivated users without a DB hit.
 */
export interface AccessTokenPayload {
  sub: string;          // user id
  email: string;
  role: UserRole;
  status: UserStatus;
  iat?: number;
  exp?: number;
  iss?: string;
  aud?: string;
}

/**
 * Minimal shape returned by the auth repository for AuthUser consumers.
 * Mirrors what the access-token payload carries, plus a status flag.
 */
export interface AuthUserShape {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}