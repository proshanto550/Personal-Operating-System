/**
 * Frontend mirror of the Goal domain. Values come straight off the API;
 * ISO date strings are left as strings until formatted in the UI layer.
 */

export type GoalStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived';
export type GoalCadence = 'one_off' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
export type GoalPriority = 'low' | 'medium' | 'high';
export type MilestoneStatus = 'pending' | 'in_progress' | 'done' | 'skipped';
export type KeyResultUnit = 'percent' | 'number' | 'currency' | 'boolean';

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: GoalStatus;
  cadence: GoalCadence;
  priority: GoalPriority;
  startDate: string | null;
  dueDate: string | null;
  progressPercent: number;
  createdAt: string;
  updatedAt: string;
}

export interface GoalMilestone {
  id: string;
  goalId: string;
  title: string;
  description: string | null;
  status: MilestoneStatus;
  orderIndex: number;
  dueDate: string | null;
  completedAt: string | null;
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
  createdAt: string;
  updatedAt: string;
}

export interface GoalWithRelations extends Goal {
  milestones: GoalMilestone[];
  keyResults: GoalKeyResult[];
}

export interface GoalProgressPoint {
  date: string; // YYYY-MM-DD
  avgProgress: number; // 0-100
}

export interface GoalAnalyticsBucket<TKey extends string, TValue extends number> {
  key: TKey;
  label: string;
  count: TValue;
}

export interface GoalAnalyticsCadenceBucket {
  cadence: GoalCadence;
  label: string;
  total: number;
  completed: number;
  completionRate: number; // 0-100
}

export interface GoalAnalyticsPriorityBucket {
  priority: GoalPriority;
  label: string;
  total: number;
  active: number;
  meanProgress: number; // 0-100
}

export interface GoalAnalytics {
  totals: {
    total: number;
    active: number;
    completed: number;
    paused: number;
    overdue: number;
    meanProgress: number; // 0-100
    meanActiveProgress: number;
  };
  byStatus: Array<GoalAnalyticsBucket<GoalStatus, number>>;
  byPriority: GoalAnalyticsPriorityBucket[];
  byCadence: GoalAnalyticsCadenceBucket[];
  keyResultStats: {
    total: number;
    met: number;
    metRate: number;
  };
  progressTimeline: GoalProgressPoint[];
}
