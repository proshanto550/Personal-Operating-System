import { z } from 'zod';
import { apiPost, setAuthToken } from '@/lib/http';
import type { ApiProblem } from '@/lib/errors';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional().default(false),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(80, 'Name is too long')
      .trim(),
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .max(128, 'Use at most 128 characters'),
    confirm: z.string().min(1, 'Please confirm your password'),
    accept: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the terms' }),
    }),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Passwords don't match",
    path: ['confirm'],
  });
export type SignupValues = z.infer<typeof signupSchema>;

export type AuthSession = {
  user: { id: string; email: string; name: string | null };
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
};

/**
 * Shape returned by POST /auth/login & POST /auth/signup.
 */
type AuthResponse = {
  user: AuthSession['user'];
  tokens: { accessToken: string; refreshToken?: string; expiresIn: number };
};

/**
 * Login. Throws ApiError on failure (handled by useAuthForm).
 */
export async function login(values: LoginValues): Promise<AuthSession> {
  const data = await apiPost<AuthResponse, { email: string; password: string }>(
    '/auth/login',
    { email: values.email, password: values.password },
  );
  setAuthToken(data.tokens.accessToken);
  return {
    user: data.user,
    accessToken: data.tokens.accessToken,
    refreshToken: data.tokens.refreshToken,
    expiresIn: data.tokens.expiresIn,
  };
}

/**
 * Signup. Throws ApiError on failure.
 */
export async function signup(values: SignupValues): Promise<AuthSession> {
  const data = await apiPost<
    AuthResponse,
    { name: string; email: string; password: string }
  >('/auth/signup', {
    name: values.name,
    email: values.email,
    password: values.password,
  });
  setAuthToken(data.tokens.accessToken);
  return {
    user: data.user,
    accessToken: data.tokens.accessToken,
    refreshToken: data.tokens.refreshToken,
    expiresIn: data.tokens.expiresIn,
  };
}

export type OAuthProvider = 'google' | 'github' | 'apple';

/**
 * OAuth bootstrap. Mocks the redirect to keep this scaffold backend-friendly.
 */
export async function startOAuth(provider: OAuthProvider): Promise<void> {
  // The real implementation will redirect to `${apiBaseUrl}/api/v1/auth/oauth/${provider}`.
  // For the scaffold we just log so the UX flow can be wired up later.
  // eslint-disable-next-line no-console
  console.info(`[oauth] redirect → /api/v1/auth/oauth/${provider}`);
  return Promise.resolve();
}

export type { ApiProblem };