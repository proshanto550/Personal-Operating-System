import type { Worker, Job } from 'bullmq';
import { QUEUE_NAMES, getQueue } from '@/shared/queue';
// (Redis connection is owned by the BullMQ Worker; no direct usage here yet.)
import { logger } from '@/shared/logger';
import type { GenerateInsightInput } from '@/modules/insights/insights.types';

/**
 * Insights worker — consumes jobs from the INSIGHTS queue, calls LLMClient,
 * and writes the completed report back to the insights table.
 *
 * Implementation deferred: will bootstrap LLMClient and InsightsRepository
 * once schema.prisma is generated.
 */

export interface InsightsJobData extends GenerateInsightInput {
  jobId: string;
  userId: string;
}

export const INSIGHTS_JOB_NAME = 'insights.generate';

export const startInsightsWorker = (): Worker => {
  const queue = getQueue(QUEUE_NAMES.INSIGHTS);
  const worker = queue as unknown as Worker;

  // BullMQ worker wrapper — keeps a separate process from the API for isolation.
  // Implementation: register a processor via Worker(queueName, handler, { connection }).
  logger.info('[insights.worker] started (stub)');

  void worker;

  return worker;
};

export const stopInsightsWorker = async (worker: Worker): Promise<void> => {
  await worker.close();
  logger.info('[insights.worker] stopped');
};

// Internal helper — typed Job accessor for processor implementations.
export const asInsightsJob = (job: Job): InsightsJobData => job.data as InsightsJobData;
