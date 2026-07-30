import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
} from 'axios';
import { env } from './env';
import { ApiError, type ApiProblem } from './errors';

/**
 * Axios instance preconfigured for the Personal OS API.
 *
 * Responsibilities:
 *   - Inject `Authorization: Bearer <token>` from the configured token
 *     getter, so callers don't have to thread tokens through every call.
 *   - Send JSON; declare JSON.
 *   - Map non-2xx responses to a typed `ApiError` carrying the RFC 7807
 *     problem payload. Callers can `try/catch` once and inspect.
 *
 * Modules that need to wire a token (auth) read/write through the public
 * `setAuthToken` / `getAuthToken` accessors so we avoid a hard import
 * cycle with the auth module.
 */

const TOKEN_STORAGE_KEY = 'pos:access_token';

let authToken: string | null = null;

if (typeof window !== 'undefined') {
  authToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string | null): void {
  authToken = token;
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function getAuthToken(): string | null {
  return authToken;
}

export const http: AxiosInstance = axios.create({
  baseURL: `${env.apiBaseUrl}/api/v1`,
  timeout: 20_000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

http.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.set('Authorization', `Bearer ${authToken}`);
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiProblem | { error?: ApiProblem }>) => {
    const status = error.response?.status;
    const body = error.response?.data;

    // Global 401 handler: token is missing, invalid, expired, or the user
    // no longer exists. Clear the in-memory + localStorage token and bounce
    // the user to /login so they can re-authenticate instead of staring
    // at a broken dashboard. We skip this if the failing call was the
    // login endpoint itself — that path is expected to return 401 and
    // the caller wants to see the error.
    if (status === 401 && typeof window !== 'undefined') {
      const url = error.config?.url ?? '';
      const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register');
      if (!isAuthEndpoint) {
        authToken = null;
        try {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
          // localStorage may be unavailable (private mode, quota); ignore.
        }
        // Defer to next tick so the rejected promise still propagates to
        // callers' .catch handlers before the page navigates.
        if (!window.location.pathname.startsWith('/login')) {
          const next = encodeURIComponent(window.location.pathname + window.location.search);
          window.setTimeout(() => {
            window.location.href = `/login?next=${next}`;
          }, 0);
        }
      }
    }

    // Backend wraps both successes and failures in { data, meta, error }.
    // Pull the inner `error` (RFC 7807 problem details) if present.
    if (body && typeof body === 'object' && 'error' in body && (body as { error?: unknown }).error) {
      const inner = (body as { error: ApiProblem }).error;
      const problem: ApiProblem = {
        ...inner,
        status: status ?? 0,
      };
      return Promise.reject(new ApiError(problem));
    }

    // Legacy / raw RFC 7807 — already shaped correctly.
    if (body && typeof body === 'object' && 'status' in (body as object)) {
      const problem = body as ApiProblem;
      problem.status = status ?? 0;
      return Promise.reject(new ApiError(problem));
    }

    // Network / CORS / timeout — synthesize an RFC 7807-shaped envelope.
    return Promise.reject(
      new ApiError(
        {
          status: 0,
          title: 'Network Error',
          detail: error.message || 'Unable to reach the server',
          code: error.code,
        },
        error.message,
      ),
    );
  },
);

/**
 * Convenience wrappers that strip the backend's `{ data, meta, error }`
 * envelope so feature code can `await apiPost(...)` and get the inner payload.
 */
async function unwrap<T>(p: Promise<{ data: T | { data?: T } }>): Promise<T> {
  const r = await p;
  const body = r.data as T | { data?: T };
  if (body && typeof body === 'object' && 'data' in (body as object) && (body as { data?: T }).data !== undefined) {
    return (body as { data: T }).data;
  }
  return body as T;
}

/** Convenience wrapper so feature layers rarely touch axios directly. */
export function apiGet<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  return unwrap<T>(http.get(url, config));
}

export function apiPost<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  return unwrap<T>(http.post(url, body, config));
}

export function apiPatch<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  return unwrap<T>(http.patch(url, body, config));
}

export function apiDelete<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  return unwrap<T>(http.delete(url, config));
}
