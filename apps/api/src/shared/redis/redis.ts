import IORedis, { type Redis } from 'ioredis';
import { env } from '@config/env';
import { logger } from '@shared/logger';

/**
 * Redis singleton used by BullMQ, rate limiting, and ad-hoc caching.
 *
 * Lazy-by-default: the client connects on first use (not on import) so that
 * local dev / smoke tests can boot the API without Redis running. Connection
 * errors are logged once at WARN level and subsequent calls continue to attempt
 * reconnection via ioredis's built-in retry strategy.
 */
let _client: Redis | null = null;
let _warnedAboutRedis = false;

export const getRedisClient = (): Redis => {
  if (!_client) {
    _client = new IORedis(env.REDIS_URL, {
      maxRetriesPerRequest: null, // required by BullMQ
      enableReadyCheck: true,
      // Lazy connect: don't open a TCP socket until the first command.
      lazyConnect: true,
      enableOfflineQueue: false,
      connectTimeout: 5_000,
      // Quiet, sane retry: backoff up to 2s, no max retries.
      retryStrategy: (times) => Math.min(50 * times, 2000),
    });

    _client.on('error', (err: NodeJS.ErrnoException) => {
      if (err?.code === 'ECONNREFUSED' && !_warnedAboutRedis) {
        _warnedAboutRedis = true;
        logger.warn(
          { err: { code: err.code, address: (err as { address?: string }).address } },
          'Redis is not reachable — rate limiting and queues will degrade. Start Redis or set REDIS_URL to silence.',
        );
      }
    });
  }
  return _client;
};

export const disconnectRedis = async (): Promise<void> => {
  if (_client) {
    try {
      await _client.quit();
    } catch {
      _client.disconnect();
    }
    _client = null;
  }
};