import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';
import type { AuthService } from './auth.service';
import type {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RefreshDto,
  RegisterDto,
  ResetPasswordDto,
  UpdateProfileDto,
  VerifyEmailDto,
} from './auth.schema';
import type { AuthUser } from '@/types/auth-context';

/**
 * Auth controller — HTTP boundary. Maps DTOs to service calls, wraps every
 * handler in `asyncHandler` so rejected promises propagate to the central
 * error middleware, and uses the standard response envelope.
 */
export const createAuthController = (service: AuthService) => {
  const requireUser = (req: Request): AuthUser => {
    if (!req.user) {
      // Should never happen — protected routes mount `authenticate` first.
      throw new Error('Authenticated user required');
    }
    return req.user;
  };

  return {
    // -------- public --------

    register: asyncHandler(async (req: Request, res: Response) => {
      const body = req.body as RegisterDto;
      const result = await service.register({
        email: body.email,
        password: body.password,
        name: body.name,
        timezone: body.timezone,
        locale: body.locale,
      });
      return created(res, result);
    }),

    login: asyncHandler(async (req: Request, res: Response) => {
      const body = req.body as LoginDto;
      const result = await service.login({
        email: body.email,
        password: body.password,
        userAgent: req.header('user-agent') ?? undefined,
        ip: req.ip,
      });
      return ok(res, result);
    }),

    refresh: asyncHandler(async (req: Request, res: Response) => {
      const body = req.body as RefreshDto;
      const result = await service.refresh({
        refreshToken: body.refreshToken,
        userAgent: req.header('user-agent') ?? undefined,
        ip: req.ip,
      });
      return ok(res, result);
    }),

    forgotPassword: asyncHandler(async (req: Request, res: Response) => {
      const body = req.body as ForgotPasswordDto;
      await service.requestPasswordReset({
        email: body.email,
        ip: req.ip,
      });
      return noContent(res);
    }),

    resetPassword: asyncHandler(async (req: Request, res: Response) => {
      const body = req.body as ResetPasswordDto;
      await service.performPasswordReset({
        token: body.token,
        newPassword: body.password,
        ip: req.ip,
      });
      return noContent(res);
    }),

    verifyEmail: asyncHandler(async (req: Request, res: Response) => {
      const body = req.body as VerifyEmailDto;
      await service.verifyEmail({ token: body.token });
      return noContent(res);
    }),

    // -------- protected --------

    logout: asyncHandler(async (req: Request, res: Response) => {
      const body = (req.body ?? { refreshToken: undefined }) as { refreshToken?: string };
      if (body.refreshToken) {
        await service.logout({ refreshToken: body.refreshToken });
      }
      return noContent(res);
    }),

    logoutAll: asyncHandler(async (req: Request, res: Response) => {
      const user = requireUser(req);
      await service.logoutAll(user.id);
      return noContent(res);
    }),

    me: asyncHandler(async (req: Request, res: Response) => {
      const user = requireUser(req);
      const profile = await service.getMe(user.id);
      return ok(res, profile);
    }),

    updateMe: asyncHandler(async (req: Request, res: Response) => {
      const user = requireUser(req);
      const body = req.body as UpdateProfileDto;
      const updated = await service.updateProfile(user.id, body);
      return ok(res, updated);
    }),

    changePassword: asyncHandler(async (req: Request, res: Response) => {
      const user = requireUser(req);
      const body = req.body as ChangePasswordDto;
      await service.changePassword({
        userId: user.id,
        currentPassword: body.currentPassword,
        newPassword: body.newPassword,
      });
      return noContent(res);
    }),
  };
};

export type AuthController = ReturnType<typeof createAuthController>;