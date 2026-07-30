import { z } from 'zod';

/**
 * Zod schemas for auth request/response bodies.
 *
 * Password rule: 8+ chars with at least one uppercase, one lowercase, one
 * digit, and one symbol. Same rule on the client (authApi.signupSchema).
 * Email is normalized to lowercase before save in the service.
 */

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .refine(
    (v) =>
      /[a-z]/.test(v) &&
      /[A-Z]/.test(v) &&
      /\d/.test(v) &&
      /[^A-Za-z0-9]/.test(v),
    {
      message:
        'Password must include uppercase, lowercase, a number, and a symbol',
    },
  );

export const RegisterSchema = z.object({
  email: z.string().email().max(254).toLowerCase(),
  password: passwordSchema,
  name: z.string().min(1).max(120),
  timezone: z.string().max(64).optional(),
  locale: z.string().max(16).optional(),
});
export type RegisterDto = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().email().max(254).toLowerCase(),
  password: z.string().min(1).max(128),
});
export type LoginDto = z.infer<typeof LoginSchema>;

export const RefreshSchema = z.object({
  refreshToken: z.string().min(1),
});
export type RefreshDto = z.infer<typeof RefreshSchema>;

export const ForgotPasswordSchema = z.object({
  email: z.string().email().max(254).toLowerCase(),
});
export type ForgotPasswordDto = z.infer<typeof ForgotPasswordSchema>;

export const ResetPasswordSchema = z.object({
  token: z.string().min(1),
  password: passwordSchema,
});
export type ResetPasswordDto = z.infer<typeof ResetPasswordSchema>;

export const VerifyEmailSchema = z.object({
  token: z.string().min(1),
});
export type VerifyEmailDto = z.infer<typeof VerifyEmailSchema>;

export const UpdateProfileSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  timezone: z.string().max(64).optional(),
  locale: z.string().max(16).optional(),
  avatarUrl: z.string().url().max(2048).nullable().optional(),
});
export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from the current one',
    path: ['newPassword'],
  });
export type ChangePasswordDto = z.infer<typeof ChangePasswordSchema>;