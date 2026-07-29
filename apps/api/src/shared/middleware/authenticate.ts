import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '@shared/errors';
import type { AuthUser } from '@/types/auth-context';
import { verifyAccessToken } from '@modules/auth/jwt.service';

/**
 * Bearer-token JWT authentication.
 *
 * - Parses Authorization: Bearer <token>
 * - Verifies the access JWT (HS256, issuer + audience checked)
 * - Attaches the verified AuthUser to req.user
 * - Rejects suspended/deleted users at the edge with 401
 *
 * Pair with `authorize(...roles)` for role-based access control.
 */
export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.header('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing bearer token'));
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return next(new UnauthorizedError('Missing bearer token'));
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    return next(err);
  }

  if (payload.status !== 'ACTIVE') {
    return next(new UnauthorizedError('Account is not active'));
  }

  const user: AuthUser = {
    id: payload.sub,
    email: payload.email,
    role: payload.role,
    status: payload.status,
  };

  req.user = user;
  next();
};

/**
 * Variant that allows suspended users to authenticate (e.g. to refresh tokens
 * or read "your account is suspended" guidance). Not currently used; provided
 * for future self-service flows.
 */
export const authenticateAllowSuspended = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const header = req.header('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing bearer token'));
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) return next(new UnauthorizedError('Missing bearer token'));

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      status: payload.status,
    };
    next();
  } catch (err) {
    next(err);
  }
};