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

let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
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
  (error: AxiosError<ApiProblem>) => {
    if (error.response?.data && typeof error.response.data === 'object') {
      const problem: ApiProblem = {
        ...error.response.data,
        status: error.response.status,
      };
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

/** Convenience wrapper so feature layers rarely touch axios directly. */
export async function apiGet<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const r = await http.get<T>(url, config);
  return r.data;
}

export async function apiPost<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  const r = await http.post<T>(url, body, config);
  return r.data;
}

export async function apiPatch<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  const r = await http.patch<T>(url, body, config);
  return r.data;
}

export async function apiDelete<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const r = await http.delete<T>(url, config);
  return r.data;
}
