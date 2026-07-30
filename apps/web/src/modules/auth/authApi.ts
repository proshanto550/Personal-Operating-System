import { z } from 'zod';
import { apiGet, apiPatch, apiPost, setAuthToken } from '@/lib/http';
import type { ApiProblem } from '@/lib/errors';

// Stored at login time so logout can revoke the refresh token server-side.
let storedRefreshToken: string | null = null;
if (typeof window !== 'undefined') {
  storedRefreshToken = window.localStorage.getItem('pos:refresh_token');
}

export function setRefreshToken(token: string | null): void {
  storedRefreshToken = token;
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem('pos:refresh_token', token);
  else window.localStorage.removeItem('pos:refresh_token');
}

export function getRefreshToken(): string | null {
  return storedRefreshToken;
}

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
      .max(128, 'Use at most 128 characters')
      .refine(
        (v) =>
          /[a-z]/.test(v) &&
          /[A-Z]/.test(v) &&
          /\d/.test(v) &&
          /[^A-Za-z0-9]/.test(v),
        {
          message:
            'Mix uppercase, lowercase, a number, and a symbol.',
        },
      ),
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
  user: UserProfile;
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
};

export type UserProfile = {
  id: string;
  email: string;
  name: string | null;
  role?: string;
  status?: string;
  emailVerified?: boolean;
  timezone?: string;
  locale?: string;
  avatarUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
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
  if (data.tokens.refreshToken) setRefreshToken(data.tokens.refreshToken);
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
  >('/auth/register', {
    name: values.name,
    email: values.email,
    password: values.password,
  });
  setAuthToken(data.tokens.accessToken);
  if (data.tokens.refreshToken) setRefreshToken(data.tokens.refreshToken);
  return {
    user: data.user,
    accessToken: data.tokens.accessToken,
    refreshToken: data.tokens.refreshToken,
    expiresIn: data.tokens.expiresIn,
  };
}

/**
 * Logout. Best-effort:
 *  - If we have a refresh token, ask the server to revoke it.
 *  - Always clear the local access + refresh tokens so the user is
 *    effectively signed out even if the server call fails.
 */
export async function logout(): Promise<void> {
  const refresh = getRefreshToken();
  try {
    if (refresh) {
      await apiPost<void, { refreshToken: string }>('/auth/logout', {
        refreshToken: refresh,
      });
    }
  } catch {
    // Network/server failure shouldn't block local sign-out.
  } finally {
    setAuthToken(null);
    setRefreshToken(null);
  }
}

export async function getMe(): Promise<UserProfile> {
  return apiGet<UserProfile>('/auth/me');
}

export async function updateProfile(input: {
  name?: string;
  timezone?: string;
  locale?: string;
  avatarUrl?: string | null;
}): Promise<UserProfile> {
  return apiPatch<UserProfile, typeof input>('/auth/me', input);
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await apiPatch<void, typeof input>('/auth/me/password', input);
}

export async function requestPasswordReset(email: string): Promise<void> {
  await apiPost<void, { email: string }>('/auth/forgot-password', { email });
}

export async function resetPassword(input: {
  token: string;
  password: string;
}): Promise<void> {
  await apiPost<void, typeof input>('/auth/reset-password', input);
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