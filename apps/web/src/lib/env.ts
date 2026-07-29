/**
 * Build-time environment access. Only variables prefixed with `VITE_`
 * are exposed to the browser by Vite. Anything else belongs on the backend.
 *
 * Keep this file the ONLY place env vars are read; components import
 * from here so we have one source of truth and can fail fast in dev.
 */

// Augment Vite's ambient `ImportMetaEnv` with the variables we use.
// `vite/client` already declares ImportMeta; we only need to extend its `env`.
declare global {
  interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    readonly VITE_APP_URL?: string;
    readonly VITE_SENTRY_DSN?: string;
  }
}

const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

const APP_URL: string =
  import.meta.env.VITE_APP_URL ?? 'http://localhost:5173';

const SENTRY_DSN: string | undefined = import.meta.env.VITE_SENTRY_DSN;

if (!API_BASE_URL) {
  throw new Error('VITE_API_BASE_URL is not set');
}

export const env = {
  apiBaseUrl: API_BASE_URL.replace(/\/+$/, ''),
  appUrl: APP_URL.replace(/\/+$/, ''),
  sentryDsn: SENTRY_DSN,
  isProduction: import.meta.env.PROD,
  isDevelopment: import.meta.env.DEV,
} as const;
