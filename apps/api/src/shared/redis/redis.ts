import IORedis, { type Redis } from 'ioredis';

/**
 * Redis singleton used by BullMQ, rate limiting, and ad-hoc caching.
 * Implementation deferred; env wiring will be added once we boot workers.
 */
let _client: Redis | null = null;

export const getRedisClient = (): Redis => {
  if (!_client) {
    _client = new IORedis({
      maxRetriesPerRequest: null, // required by BullMQ
      enableReadyCheck: true,
    });
  }
  return _client;
};

export const disconnectRedis = async (): Promise<void> => {
  if (_client) {
    await _client.quit();
    _client = null;
  }
};