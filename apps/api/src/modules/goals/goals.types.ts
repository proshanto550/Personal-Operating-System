/**
 * Goal domain types — mirrors the goals, goal_milestones, goal_key_results,
 * and goal_progress_logs tables in DATABASE.md §5.1.5–5.1.8.
 *
 * Every ISO string here is UTC; the frontend formats per the user's locale.
 */

export type GoalStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived';
export type GoalCadence =
  | 'one_off'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'yearly';
export type GoalPriority = 'low' | 'medium' | 'high';
export type MilestoneStatus = 'pending' | 'in_progress' | 'done' | 'skipped';
export type KeyResultUnit = 'percent' | 'number' | 'currency' | 'boolean';

/** A goal as returned by the list endpoint. Rollup progress is cached in DB. */
export interface Goal {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  cadence: GoalCadence;
  status: GoalStatus;
  priority: GoalPriority;
  startDate: string | null;
  dueDate: string | null;
  progressPercent: number; // 0..100, server-cached mean of KR completion %
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface GoalMilestone {
  id: string;
  goalId: string;
  title: string;
  status: MilestoneStatus;
  dueDate: string | null;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export interface GoalKeyResult {
  id: string;
  goalId: string;
  title: string;
  unit: KeyResultUnit;
  startValue: number;
  targetValue: number;
  currentValue: number;
  /** Computed per-KR completion (0..100). Not persisted; derived by service. */
  progressPercent?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GoalProgressLog {
  id: string;
  goalId: string;
  percent: number;
  recordedAt: string;
}

/** Goal with full sub-resources eagerly loaded (used by detail/get endpoints). */
export interface GoalWithRelations extends Goal {
  milestones: GoalMilestone[];
  keyResults: GoalKeyResult[];
}

/** Server-precomputed analytics returned by GET /goals/analytics/summary. */
export interface GoalAnalytics {
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  overdueGoals: number;
  meanProgressPercent: number;
  totalKeyResults: number;
  completedKeyResults: number;
  totalMilestones: number;
  doneMilestones: number;
  byStatus: Record<GoalStatus, number>;
  byCadence: Record<GoalCadence, number>;
  byPriority: Record<GoalPriority, number>;
  /** Last 30 days, oldest first. */
  progressTimeline: Array<{ date: string; percent: number }>;
}

/** Per-goal progress history for the trend chart. */
export interface GoalProgressPoint {
  recordedAt: string;
  percent: number;
}