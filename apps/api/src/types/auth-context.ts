/**
 * Authenticated user as exposed on the request via the authenticate middleware.
 * Populated from a verified access JWT (HS256). `status` allows downstream
 * handlers to reject suspended/deleted users without re-hitting the DB.
 */
import { UserRole as PrismaUserRole, UserStatus as PrismaUserStatus } from '@prisma/client';

export type UserRole = PrismaUserRole;
export type UserStatus = PrismaUserStatus;

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}
