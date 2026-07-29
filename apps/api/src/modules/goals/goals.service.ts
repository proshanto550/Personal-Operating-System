import type { GoalsRepository } from './goals.repository';
import type { Goal } from './goals.types';
import type { CreateGoalDto, ListGoalsQuery, UpdateGoalDto } from './goals.schema';

/**
 * Goals service — business rules; multi-tenant scoping lives here.
 * Implementation deferred.
 */
export interface GoalsService {
  list(input: { userId: string } & ListGoalsQuery): Promise<{ items: Goal[]; nextCursor: string | null }>;
  get(input: { userId: string; id: string }): Promise<Goal>;
  create(input: { userId: string } & CreateGoalDto): Promise<Goal>;
  update(input: { userId: string; id: string } & UpdateGoalDto): Promise<Goal>;
  remove(input: { userId: string; id: string }): Promise<void>;
}

export const createGoalsService = (_repo: GoalsRepository): GoalsService => {
  throw new Error('goals.service not implemented');
};