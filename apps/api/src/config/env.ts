import 'dotenv/config';
import { z } from 'zod';

/**
 * Runtime environment schema.
 * Validated once at process start; failure aborts boot (fail-fast).
 */
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  HOST: z.string().default('0.0.0.0'),
  APP_NAME: z.string().default('personal-os-api'),
  APP_URL: z.string().url().optional(),
  WEB_URL: z.string().url().optional(),

  CORS_ORIGINS: z.string().default(''),

  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),

  // Auth — JWT
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be >=32 chars'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be >=32 chars'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),
  JWT_ISSUER: z.string().default('personal-os-api'),
  JWT_AUDIENCE: z.string().default('personal-os-web'),
  BCRYPT_COST: z.coerce.number().int().min(4).max(15).default(12),

  // Auth — lockout / throttling
  AUTH_MAX_FAILED_LOGINS: z.coerce.number().int().min(1).default(5),
  AUTH_LOCKOUT_SECONDS: z.coerce.number().int().min(1).default(900), // 15 min
  AUTH_EMAIL_VERIFICATION_TTL_SECONDS: z.coerce.number().int().min(60).default(60 * 60 * 24), // 24h
  AUTH_PASSWORD_RESET_TTL_SECONDS: z.coerce.number().int().min(60).default(60 * 30), // 30 min

  // Cookies
  COOKIE_DOMAIN: z.string().default('localhost'),
  COOKIE_SECURE: z
    .union([z.boolean(), z.enum(['true', 'false'])])
    .transform((v) => (typeof v === 'boolean' ? v : v === 'true'))
    .default(false),

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),
  RATE_LIMIT_AUTH_MAX: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_AI_MAX: z.coerce.number().int().positive().default(20),

  LLM_PROVIDER: z.enum(['openai', 'anthropic', 'local']).default('openai'),
  LLM_API_KEY: z.string().optional().default(''),
  LLM_MODEL: z.string().default('gpt-4o'),

  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),

  SENTRY_DSN: z.string().optional(),
});

export type Env = z.infer<typeof EnvSchema>;

/**
 * Parse and validate the runtime environment. Throws on invalid input — call once at boot.
 * In test runs where env may be incomplete, we accept a permissive fallback only when
 * explicitly opted into (not exposed here; tests construct env directly).
 */
const parseEnv = (): Env => {
  const result = EnvSchema.safeParse(process.env);
  if (!result.success) {
    // Surface the first few errors clearly; abort boot.
    const issues = result.error.issues
      .slice(0, 5)
      .map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`)
      .join('\n');
    // eslint-disable-next-line no-console
    console.error(`Invalid environment configuration:\n${issues}`);
    throw new Error('Invalid environment configuration');
  }
  return result.data;
};

export const env: Env = parseEnv();

export const isProd = (): boolean => env.NODE_ENV === 'production';
export const isTest = (): boolean => env.NODE_ENV === 'test';
export const isDev = (): boolean => env.NODE_ENV === 'development';
