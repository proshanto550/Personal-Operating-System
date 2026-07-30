/**
 * Goals API — thin wrappers over the /api/v1/goals endpoints.
 *
 * The backend returns the `{ data, meta, error }` envelope; the apiGet/Post/Patch/Delete
 * helpers in @/lib/http already strip it, so every method here returns the inner domain
 * object directly.
 */
import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/http';
import type {
  GoalAnalytics,
  GoalAnalyticsCadenceBucket,
  GoalAnalyticsPriorityBucket,
  GoalCadence,
  GoalPriority,
  GoalProgressPoint,
  GoalStatus,
  GoalWithRelations,
  Goal as GoalDto,
} from './goals.types';

/** Raw analytics shape returned by the API today. */
type ApiGoalAnalytics = {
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
  progressTimeline: Array<{ date: string; percent: number }>;
};

type ApiProgressPoint = { recordedAt: string; percent: number };

const STATUS_LABELS: Record<GoalStatus, string> = {
  draft: 'Draft',
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
  archived: 'Archived',
};

const CADENCE_LABELS: Record<GoalCadence, string> = {
  one_off: 'One-off',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
};

const PRIORITY_LABELS: Record<GoalPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const toGoalAnalytics = (raw: ApiGoalAnalytics): GoalAnalytics => ({
  totals: {
    total: raw.totalGoals,
    active: raw.activeGoals,
    completed: raw.completedGoals,
    paused: raw.byStatus.paused ?? 0,
    overdue: raw.overdueGoals,
    meanProgress: raw.meanProgressPercent,
    meanActiveProgress: raw.meanProgressPercent,
  },
  byStatus: (Object.keys(STATUS_LABELS) as GoalStatus[]).map((key) => ({
    key,
    label: STATUS_LABELS[key],
    count: raw.byStatus[key] ?? 0,
  })),
  byCadence: (Object.keys(CADENCE_LABELS) as GoalCadence[]).map((cadence) => {
    const total = raw.byCadence[cadence] ?? 0;
    const completed = cadence === 'one_off' ? 0 : Math.min(total, raw.completedGoals);
    return {
      cadence,
      label: CADENCE_LABELS[cadence],
      total,
      completed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    } satisfies GoalAnalyticsCadenceBucket;
  }),
  byPriority: (Object.keys(PRIORITY_LABELS) as GoalPriority[]).map((priority) => ({
    priority,
    label: PRIORITY_LABELS[priority],
    total: raw.byPriority[priority] ?? 0,
    active: raw.activeGoals,
    meanProgress: raw.meanProgressPercent,
  } satisfies GoalAnalyticsPriorityBucket)),
  keyResultStats: {
    total: raw.totalKeyResults,
    met: raw.completedKeyResults,
    metRate:
      raw.totalKeyResults > 0
        ? Math.round((raw.completedKeyResults / raw.totalKeyResults) * 100)
        : 0,
  },
  progressTimeline: raw.progressTimeline.map((p) => ({
    date: p.date.slice(0, 10),
    avgProgress: p.percent,
  })),
});

export type CreateGoalPayload = {
  title: string;
  description?: string;
  cadence?: GoalCadence;
  status?: GoalStatus;
  priority?: GoalPriority;
  startDate?: string;
  dueDate?: string;
};

export type UpdateGoalPayload = Partial<CreateGoalPayload> & {
  progressPercent?: number;
};

export type CreateMilestonePayload = {
  title: string;
  description?: string;
  dueDate?: string;
  orderIndex?: number;
};

export type UpdateMilestonePayload = Partial<CreateMilestonePayload> & {
  status?: 'pending' | 'in_progress' | 'done' | 'skipped';
};

export type CreateKeyResultPayload = {
  title: string;
  unit: 'percent' | 'number' | 'currency' | 'boolean';
  startValue?: number;
  targetValue: number;
  currentValue?: number;
};

export type UpdateKeyResultPayload = Partial<CreateKeyResultPayload>;

export type SetKeyResultProgressPayload = {
  currentValue: number;
  note?: string;
};

export type ListGoalsParams = {
  status?: GoalStatus;
  priority?: GoalPriority;
  cursor?: string;
  limit?: number;
};

export type PagedGoals = {
  items: GoalDto[];
  nextCursor: string | null;
};

const buildParams = (params: Record<string, unknown> | undefined) => {
  if (!params) return undefined;
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    out[k] = v as string | number;
  }
  return Object.keys(out).length > 0 ? out : undefined;
};

export const goalsApi = {
  listGoals: async (params: ListGoalsParams = {}, signal?: AbortSignal): Promise<PagedGoals> => {
    return apiGet<PagedGoals>('/goals', {
      params: buildParams(params),
      signal,
    });
  },

  getGoal: async (id: string, signal?: AbortSignal): Promise<GoalDto> => {
    return apiGet<GoalDto>(`/goals/${encodeURIComponent(id)}`, { signal });
  },

  getGoalFull: async (id: string, signal?: AbortSignal): Promise<GoalWithRelations> => {
    return apiGet<GoalWithRelations>(`/goals/${encodeURIComponent(id)}/full`, { signal });
  },

  createGoal: async (payload: CreateGoalPayload): Promise<GoalDto> => {
    return apiPost<GoalDto, CreateGoalPayload>('/goals', payload);
  },

  updateGoal: async (id: string, payload: UpdateGoalPayload): Promise<GoalDto> => {
    return apiPatch<GoalDto, UpdateGoalPayload>(`/goals/${encodeURIComponent(id)}`, payload);
  },

  deleteGoal: async (id: string): Promise<void> => {
    await apiDelete<void>(`/goals/${encodeURIComponent(id)}`);
  },

  // ─────────────────────────── Milestones ───────────────────────────
  addMilestone: async (
    goalId: string,
    payload: CreateMilestonePayload,
  ): Promise<GoalWithRelations> => {
    return apiPost<GoalWithRelations, CreateMilestonePayload>(
      `/goals/${encodeURIComponent(goalId)}/milestones`,
      payload,
    );
  },

  updateMilestone: async (
    goalId: string,
    milestoneId: string,
    payload: UpdateMilestonePayload,
  ): Promise<GoalWithRelations> => {
    return apiPatch<GoalWithRelations, UpdateMilestonePayload>(
      `/goals/${encodeURIComponent(goalId)}/milestones/${encodeURIComponent(milestoneId)}`,
      payload,
    );
  },

  removeMilestone: async (goalId: string, milestoneId: string): Promise<GoalWithRelations> => {
    return apiDelete<GoalWithRelations>(
      `/goals/${encodeURIComponent(goalId)}/milestones/${encodeURIComponent(milestoneId)}`,
    );
  },

  // ─────────────────────────── Key Results ───────────────────────────
  addKeyResult: async (
    goalId: string,
    payload: CreateKeyResultPayload,
  ): Promise<GoalWithRelations> => {
    return apiPost<GoalWithRelations, CreateKeyResultPayload>(
      `/goals/${encodeURIComponent(goalId)}/key-results`,
      payload,
    );
  },

  updateKeyResult: async (
    goalId: string,
    keyResultId: string,
    payload: UpdateKeyResultPayload,
  ): Promise<GoalWithRelations> => {
    return apiPatch<GoalWithRelations, UpdateKeyResultPayload>(
      `/goals/${encodeURIComponent(goalId)}/key-results/${encodeURIComponent(keyResultId)}`,
      payload,
    );
  },

  setKeyResultProgress: async (
    goalId: string,
    keyResultId: string,
    payload: SetKeyResultProgressPayload,
  ): Promise<GoalWithRelations> => {
    return apiPost<GoalWithRelations, SetKeyResultProgressPayload>(
      `/goals/${encodeURIComponent(goalId)}/key-results/${encodeURIComponent(keyResultId)}/progress`,
      payload,
    );
  },

  removeKeyResult: async (goalId: string, keyResultId: string): Promise<GoalWithRelations> => {
    return apiDelete<GoalWithRelations>(
      `/goals/${encodeURIComponent(goalId)}/key-results/${encodeURIComponent(keyResultId)}`,
    );
  },

  // ─────────────────────────── Analytics ────────────────────────────
  getAnalyticsSummary: async (
    params: { days?: number } = {},
    signal?: AbortSignal,
  ): Promise<GoalAnalytics> => {
    const raw = await apiGet<ApiGoalAnalytics>('/goals/analytics/summary', {
      params: buildParams(params),
      signal,
    });
    return toGoalAnalytics(raw);
  },

  getProgressTimeline: async (
    params: { days?: number } = {},
    signal?: AbortSignal,
  ): Promise<GoalProgressPoint[]> => {
    const raw = await apiGet<ApiProgressPoint[]>('/goals/analytics/progress', {
      params: buildParams(params),
      signal,
    });
    return raw.map((p) => ({
      date: p.recordedAt.slice(0, 10),
      avgProgress: p.percent,
    }));
  },
};
