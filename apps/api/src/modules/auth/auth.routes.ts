import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { authenticate, validate } from '@/shared/middleware';
import { authRateLimiter } from '@/shared/middleware/rate-limit';
import {
  ChangePasswordSchema,
  ForgotPasswordSchema,
  LoginSchema,
  RefreshSchema,
  RegisterSchema,
  ResetPasswordSchema,
  UpdateProfileSchema,
  VerifyEmailSchema,
} from './auth.schema';
import { createAuthController } from './auth.controller';
import { createAuthRepository } from './auth.repository';
import { createAuthService } from './auth.service';

/**
 * Auth routes — mounted at /api/v1/auth
 *
 * Public endpoints:
 *   POST /register
 *   POST /login
 *   POST /refresh
 *   POST /forgot-password
 *   POST /reset-password
 *   POST /verify-email
 *
 * Protected endpoints (require Bearer JWT via `authenticate`):
 *   POST /logout
 *   POST /logout-all
 *   GET  /me
 *   PATCH /me
 *   PATCH /me/password
 */
export const buildAuthRouter = (): Router => {
  const router = Router();

  const repo = createAuthRepository();
  const service = createAuthService(repo);
  const controller = createAuthController(service);

  // Public
  router.post('/register', validate(RegisterSchema), authRateLimiter, controller.register);
  router.post('/login', validate(LoginSchema), authRateLimiter, controller.login);
  router.post('/refresh', validate(RefreshSchema), authRateLimiter, controller.refresh);
  router.post('/forgot-password', validate(ForgotPasswordSchema), authRateLimiter, controller.forgotPassword);
  router.post('/reset-password', validate(ResetPasswordSchema), authRateLimiter, controller.resetPassword);
  router.post('/verify-email', validate(VerifyEmailSchema), controller.verifyEmail);

  // Protected
  router.post('/logout', authenticate, controller.logout);
  router.post('/logout-all', authenticate, controller.logoutAll);
  router.get('/me', authenticate, controller.me);
  router.patch('/me', authenticate, validate(UpdateProfileSchema), controller.updateMe);
  router.patch(
    '/me/password',
    authenticate,
    validate(ChangePasswordSchema),
    controller.changePassword,
  );

  return router;
};

export const AUTH_ROUTE = `${API_PREFIX}/${API_VERSION}/auth` as const;