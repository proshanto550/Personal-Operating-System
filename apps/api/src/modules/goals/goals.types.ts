/**
 * Goal domain types — mirrors DATABASE.md goals_* tables.
 * Implementation deferred.
 */
export type GoalStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived';

export type GoalCadence = 'one_off' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export type MilestoneStatus = 'pending' | 'in_progress' | 'done' | 'skipped';

export type KeyResultUnit = 'percent' | 'number' | 'currency' | 'boolean';

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  cadence: GoalCadence;
  status: GoalStatus;
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GoalMilestone {
  id: string;
  goalId: string;
  title: string;
  status: MilestoneStatus;
  dueDate: string | null;
  order: number;
}

export interface GoalKeyResult {
  id: string;
  goalId: string;
  title: string;
  unit: KeyResultUnit;
  startValue: number;
  targetValue: number;
  currentValue: number;
}