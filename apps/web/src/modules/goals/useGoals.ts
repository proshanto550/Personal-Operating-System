/**
 * Goals query hooks — TanStack Query wrappers around goalsApi.
 *
 * Key conventions:
 *   - Keys are hierarchical: ['goals'], ['goals', 'list', params], ['goals', id],
 *     ['goals', id, 'full'], ['goals', 'analytics'].
 *   - Mutations invalidate the relevant slice so any open panel re-fetches.
 */
import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from '@tanstack/react-query';
import {
  goalsApi,
  type CreateGoalPayload,
  type CreateKeyResultPayload,
  type CreateMilestonePayload,
  type ListGoalsParams,
  type PagedGoals,
  type SetKeyResultProgressPayload,
  type UpdateGoalPayload,
  type UpdateKeyResultPayload,
  type UpdateMilestonePayload,
} from './goalsApi';
import type { GoalAnalytics, GoalProgressPoint, GoalWithRelations, Goal as GoalDto } from './goals.types';

export const goalKeys = {
  all: ['goals'] as const,
  lists: () => [...goalKeys.all, 'list'] as const,
  list: (params: ListGoalsParams) => [...goalKeys.lists(), params] as const,
  details: () => [...goalKeys.all, 'detail'] as const,
  detail: (id: string) => [...goalKeys.details(), id] as const,
  full: (id: string) => [...goalKeys.details(), id, 'full'] as const,
  analytics: () => [...goalKeys.all, 'analytics'] as const,
  analyticsSummary: (days: number) => [...goalKeys.analytics(), 'summary', days] as const,
  analyticsTimeline: (days: number) => [...goalKeys.analytics(), 'timeline', days] as const,
};

// ─────────────────────────── Queries ───────────────────────────

export const useGoals = (
  params: ListGoalsParams = {},
  options?: Omit<UseQueryOptions<PagedGoals>, 'queryKey' | 'queryFn'>,
) =>
  useQuery<PagedGoals>({
    queryKey: goalKeys.list(params),
    queryFn: ({ signal }) => goalsApi.listGoals(params, signal),
    staleTime: 30_000,
    ...options,
  });

export const useGoal = (
  id: string | undefined,
  options?: Omit<UseQueryOptions<GoalDto>, 'queryKey' | 'queryFn' | 'enabled'>,
) =>
  useQuery<GoalDto>({
    queryKey: goalKeys.detail(id ?? ''),
    queryFn: ({ signal }) => goalsApi.getGoal(id as string, signal),
    enabled: Boolean(id),
    staleTime: 30_000,
    ...options,
  });

export const useGoalFull = (
  id: string | undefined,
  options?: Omit<UseQueryOptions<GoalWithRelations>, 'queryKey' | 'queryFn' | 'enabled'>,
) =>
  useQuery<GoalWithRelations>({
    queryKey: goalKeys.full(id ?? ''),
    queryFn: ({ signal }) => goalsApi.getGoalFull(id as string, signal),
    enabled: Boolean(id),
    staleTime: 15_000,
    ...options,
  });

export const useGoalAnalytics = (
  days = 30,
  options?: Omit<UseQueryOptions<GoalAnalytics>, 'queryKey' | 'queryFn'>,
) =>
  useQuery<GoalAnalytics>({
    queryKey: goalKeys.analyticsSummary(days),
    queryFn: ({ signal }) => goalsApi.getAnalyticsSummary({ days }, signal),
    staleTime: 60_000,
    ...options,
  });

export const useGoalProgressTimeline = (
  days = 30,
  options?: Omit<UseQueryOptions<GoalProgressPoint[]>, 'queryKey' | 'queryFn'>,
) =>
  useQuery<GoalProgressPoint[]>({
    queryKey: goalKeys.analyticsTimeline(days),
    queryFn: ({ signal }) => goalsApi.getProgressTimeline({ days }, signal),
    staleTime: 60_000,
    ...options,
  });

// ─────────────────────────── Mutations ───────────────────────────

const invalidateGoalTree = (qc: ReturnType<typeof useQueryClient>, id?: string) => {
  qc.invalidateQueries({ queryKey: goalKeys.lists() });
  if (id) qc.invalidateQueries({ queryKey: goalKeys.detail(id) });
  qc.invalidateQueries({ queryKey: goalKeys.analytics() });
};

export const useCreateGoal = () => {
  const qc = useQueryClient();
  return useMutation<GoalDto, Error, CreateGoalPayload>({
    mutationFn: (payload) => goalsApi.createGoal(payload),
    onSuccess: () => invalidateGoalTree(qc),
  });
};

export const useUpdateGoal = (id: string) => {
  const qc = useQueryClient();
  return useMutation<GoalDto, Error, UpdateGoalPayload>({
    mutationFn: (payload) => goalsApi.updateGoal(id, payload),
    onSuccess: () => invalidateGoalTree(qc, id),
  });
};

export const useDeleteGoal = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (goalId) => goalsApi.deleteGoal(goalId),
    onSuccess: () => invalidateGoalTree(qc),
  });
};

export const useAddMilestone = (goalId: string) => {
  const qc = useQueryClient();
  return useMutation<GoalWithRelations, Error, CreateMilestonePayload>({
    mutationFn: (payload) => goalsApi.addMilestone(goalId, payload),
    onSuccess: () => invalidateGoalTree(qc, goalId),
  });
};

export const useUpdateMilestone = (goalId: string) => {
  const qc = useQueryClient();
  return useMutation<
    GoalWithRelations,
    Error,
    { milestoneId: string; payload: UpdateMilestonePayload }
  >({
    mutationFn: ({ milestoneId, payload }) =>
      goalsApi.updateMilestone(goalId, milestoneId, payload),
    onSuccess: () => invalidateGoalTree(qc, goalId),
  });
};

export const useRemoveMilestone = (goalId: string) => {
  const qc = useQueryClient();
  return useMutation<GoalWithRelations, Error, string>({
    mutationFn: (milestoneId) => goalsApi.removeMilestone(goalId, milestoneId),
    onSuccess: () => invalidateGoalTree(qc, goalId),
  });
};

export const useAddKeyResult = (goalId: string) => {
  const qc = useQueryClient();
  return useMutation<GoalWithRelations, Error, CreateKeyResultPayload>({
    mutationFn: (payload) => goalsApi.addKeyResult(goalId, payload),
    onSuccess: () => invalidateGoalTree(qc, goalId),
  });
};

export const useUpdateKeyResult = (goalId: string) => {
  const qc = useQueryClient();
  return useMutation<
    GoalWithRelations,
    Error,
    { keyResultId: string; payload: UpdateKeyResultPayload }
  >({
    mutationFn: ({ keyResultId, payload }) =>
      goalsApi.updateKeyResult(goalId, keyResultId, payload),
    onSuccess: () => invalidateGoalTree(qc, goalId),
  });
};

export const useSetKeyResultProgress = (goalId: string) => {
  const qc = useQueryClient();
  return useMutation<
    GoalWithRelations,
    Error,
    { keyResultId: string; payload: SetKeyResultProgressPayload }
  >({
    mutationFn: ({ keyResultId, payload }) =>
      goalsApi.setKeyResultProgress(goalId, keyResultId, payload),
    onSuccess: () => invalidateGoalTree(qc, goalId),
  });
};

export const useRemoveKeyResult = (goalId: string) => {
  const qc = useQueryClient();
  return useMutation<GoalWithRelations, Error, string>({
    mutationFn: (keyResultId) => goalsApi.removeKeyResult(goalId, keyResultId),
    onSuccess: () => invalidateGoalTree(qc, goalId),
  });
};