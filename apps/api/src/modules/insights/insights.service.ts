import type { InsightsRepository } from './insights.repository';
import type { GenerateInsightInput, Insight } from './insights.types';
import type { GenerateInsightDto, ListInsightsQuery } from './insights.schema';

export interface InsightsService {
  list(input: { userId: string } & ListInsightsQuery): Promise<{ items: Insight[]; nextCursor: string | null }>;
  get(input: { userId: string; id: string }): Promise<Insight>;
  generate(input: { userId: string } & GenerateInsightDto): Promise<{ id: string; status: 'queued' }>;
  remove(input: { userId: string; id: string }): Promise<void>;
  /** Used by the worker — internal scope, not user-facing. */
  markRunning(jobId: string): Promise<void>;
  markCompleted(jobId: string, contentMd: string, tokens: { prompt: number; completion: number; model: string }): Promise<void>;
  markFailed(jobId: string, message: string): Promise<void>;
}

export const createInsightsService = (
  _repo: InsightsRepository,
  _enqueue: (input: GenerateInsightInput & { jobId: string }) => Promise<void>,
): InsightsService => {
  throw new Error('insights.service not implemented');
};