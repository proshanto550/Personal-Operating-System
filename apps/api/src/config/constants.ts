/**
 * Application-wide constants.
 * No business logic; pure values that modules reference.
 */

export const API_VERSION = 'v1';
export const API_PREFIX = `/api/${API_VERSION}`;

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;

export const REQUEST_ID_HEADER = 'X-Request-Id';

export const CORS_HEADERS = [
  'Origin',
  'X-Requested-With',
  'Content-Type',
  'Accept',
  'Authorization',
  REQUEST_ID_HEADER,
] as const;

export const REDACTED_LOG_KEYS = [
  'password',
  'token',
  'authorization',
  'cookie',
  'set-cookie',
  'refresh_token',
  'access_token',
  'api_key',
  'apikey',
  'secret',
];