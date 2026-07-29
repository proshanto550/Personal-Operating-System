import type { NextFunction, Request, Response } from 'express';
import { ForbiddenError } from '@shared/errors';
import type { AuthUser } from '@/types/auth-context';

/**
 * Role-based authorization guard. Composes after `authenticate`.
 * Implementation deferred.
 */
export const authorize = (...allowedRoles: AuthUser['role'][]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user) {
      return next(new ForbiddenError('No authenticated user'));
    }
    if (!allowedRoles.includes(user.role)) {
      return next(new ForbiddenError(`Requires role: ${allowedRoles.join(', ')}`));
    }
    next();
  };