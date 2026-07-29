import { Queue, type QueueOptions } from 'bullmq';
import { getRedisClient } from '@shared/redis';

/**
 * BullMQ producer helper.
 * Defines the queue names used across modules; workers consume them in src/workers/.
 */
export const QUEUE_NAMES = {
  INSIGHTS: 'insights',
  AI: 'ai',
  INTEGRATIONS: 'integrations',
  NOTIFICATIONS: 'notifications',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

const queues = new Map<QueueName, Queue>();

export const getQueue = (name: QueueName, options?: Partial<QueueOptions>): Queue => {
  const existing = queues.get(name);
  if (existing) return existing;

  const queue = new Queue(name, {
    connection: getRedisClient(),
    defaultJobOptions: {
      removeOnComplete: { count: 1000, age: 7 * 24 * 60 * 60 },
      removeOnFail: { count: 1000, age: 7 * 24 * 60 * 60 },
      attempts: 3,
      backoff: { type: 'exponential', delay: 5_000 },
    },
    ...options,
  });

  queues.set(name, queue);
  return queue;
};

export const closeAllQueues = async (): Promise<void> => {
  await Promise.all(Array.from(queues.values()).map((q) => q.close()));
  queues.clear();
};