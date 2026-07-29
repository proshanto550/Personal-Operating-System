import type { Insight } from './insights.types';

export interface InsightsRepository {
  list(input: {
    userId: string;
    type?: Insight['type'];
    source?: Insight['source'];
    cursor?: string;
    limit: number;
  }): Promise<{ items: Insight[]; nextCursor: string | null }>;
  findById(input: { userId: string; id: string }): Promise<Insight | null>;
  create(input: { userId: string } & Omit<Insight, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Insight>;
  update(input: { id: string; userId: string } & Partial<Insight>): Promise<Insight>;
  remove(input: { userId: string; id: string }): Promise<void>;
}

export const createInsightsRepository = (): InsightsRepository => {
  throw new Error('insights.repository not implemented');
};