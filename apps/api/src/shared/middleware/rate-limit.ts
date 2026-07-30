import rateLimit, { type Options } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedisClient } from '@shared/redis';
import { env, isDev } from '@config/env';

/**
 * Default rate limit factory.
 * Returns an Express middleware that limits requests per IP+route.
 *
 * In development we use the in-memory store so auth/API routes stay responsive
 * when Redis is not running locally. Production uses Redis for distributed limits.
 */
export const buildRateLimiter = (overrides?: Partial<Options>) => {
  const base: Partial<Options> = {
    windowMs: env.RATE_LIMIT_WINDOW_MS ?? 60_000,
    max: env.RATE_LIMIT_MAX ?? 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  };

  if (isDev()) {
    return rateLimit({ ...base, ...overrides });
  }

  return rateLimit({
    ...base,
    store: new RedisStore({
      // rate-limit-redis v4 expects a (command, ...args) -> Promise<number> signature.
      sendCommand: ((...args: string[]) =>
        getRedisClient().call(...(args as [string, ...string[]])) as Promise<number>) as never,
    }),
    ...overrides,
  });
};

/** Stricter limiter for auth endpoints. */
export const authRateLimiter = buildRateLimiter({
  windowMs: env.RATE_LIMIT_WINDOW_MS ?? 60_000,
  max: env.RATE_LIMIT_AUTH_MAX ?? 10,
});

/** AI-specific limiter. */
export const aiRateLimiter = buildRateLimiter({
  windowMs: env.RATE_LIMIT_WINDOW_MS ?? 60_000,
  max: env.RATE_LIMIT_AI_MAX ?? 20,
});