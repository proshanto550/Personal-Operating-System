import type { Goal, GoalKeyResult, GoalMilestone } from './goals.types';

/**
 * Goals repository — sole gateway to goals, goal_milestones, goal_key_results.
 * Implementation deferred.
 */
export interface GoalsRepository {
  listByUser(input: {
    userId: string;
    cursor?: string;
    limit: number;
    status?: Goal['status'];
  }): Promise<{ items: Goal[]; nextCursor: string | null }>;
  findById(input: { userId: string; id: string }): Promise<Goal | null>;
  create(input: { userId: string } & Omit<Goal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Goal>;
  update(input: { userId: string; id: string } & Partial<Goal>): Promise<Goal>;
  remove(input: { userId: string; id: string }): Promise<void>;

  // milestones
  listMilestones(goalId: string): Promise<GoalMilestone[]>;
  addMilestone(input: Omit<GoalMilestone, 'id'>): Promise<GoalMilestone>;
  updateMilestone(input: Partial<GoalMilestone> & { id: string }): Promise<GoalMilestone>;
  removeMilestone(id: string): Promise<void>;

  // key results
  listKeyResults(goalId: string): Promise<GoalKeyResult[]>;
  addKeyResult(input: Omit<GoalKeyResult, 'id'>): Promise<GoalKeyResult>;
  updateKeyResult(input: Partial<GoalKeyResult> & { id: string }): Promise<GoalKeyResult>;
  removeKeyResult(id: string): Promise<void>;
}

export const createGoalsRepository = (): GoalsRepository => {
  throw new Error('goals.repository not implemented');
};