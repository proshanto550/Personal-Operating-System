import { getRedisClient } from '@shared/redis';
import { env } from '@config/env';

/**
 * Per-account login throttling backed by Redis.
 *
 * Why Redis and not the DB?
 *   - failed_login_count / locked_until were not modeled in DATABASE.md.
 *     Adding schema migrations just for lockout adds friction.
 *   - Redis gives us atomic INCR + EXPIRE for "N attempts per window" semantics
 *     without round-tripping Postgres.
 *   - Lockouts are inherently ephemeral; self-cleaning TTL is a feature.
 *
 * Keys:
 *   auth:login:fail:<email-or-id>   → counter, TTL = AUTH_LOCKOUT_SECONDS
 *   auth:login:locked:<email-or-id> → "1", TTL = AUTH_LOCKOUT_SECONDS (lockout flag)
 *
 * The counter resets to 0 on successful login. Once it crosses AUTH_MAX_FAILED_LOGINS,
 * a lockout key is set and subsequent attempts are rejected until the TTL expires.
 */

const keyFail = (id: string): string => `auth:login:fail:${id}`;
const keyLocked = (id: string): string => `auth:login:locked:${id}`;

export const isLocked = async (identity: string): Promise<boolean> => {
  try {
    const redis = getRedisClient();
    const result = await redis.get(keyLocked(identity));
    return result === '1';
  } catch {
    return false;
  }
};

export const recordFailedAttempt = async (identity: string): Promise<{ count: number; locked: boolean }> => {
  try {
    const redis = getRedisClient();
    const count = await redis.incr(keyFail(identity));
    if (count === 1) {
      // First failure in this window — set TTL on the counter.
      await redis.expire(keyFail(identity), env.AUTH_LOCKOUT_SECONDS);
    }
    if (count >= env.AUTH_MAX_FAILED_LOGINS) {
      await redis.set(keyLocked(identity), '1', 'EX', env.AUTH_LOCKOUT_SECONDS);
      return { count, locked: true };
    }
    return { count, locked: false };
  } catch {
    return { count: 0, locked: false };
  }
};

export const resetFailedAttempts = async (identity: string): Promise<void> => {
  try {
    const redis = getRedisClient();
    await redis.del(keyFail(identity), keyLocked(identity));
  } catch {
    // Graceful fallback when Redis is unreachable
  }
};