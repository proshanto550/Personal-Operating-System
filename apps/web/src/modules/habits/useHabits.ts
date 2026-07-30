import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { habitsApi, type CreateHabitPayload, type UpdateHabitPayload } from './habitsApi';
import type { Habit, HabitStatus } from './habits.types';

export const habitKeys = {
  all: ['habits'] as const,
  lists: () => [...habitKeys.all, 'list'] as const,
  list: (params: object) => [...habitKeys.lists(), params] as const,
  detail: (id: string) => [...habitKeys.all, 'detail', id] as const,
  streak: (id: string) => [...habitKeys.all, 'streak', id] as const,
  logs: (id: string, from?: string, to?: string) => [...habitKeys.all, 'logs', id, from, to] as const,
  analytics: (id: string, weeks: number) => [...habitKeys.all, 'analytics', id, weeks] as const,
};

export const useHabits = (params: { status?: HabitStatus } = {}) =>
  useQuery<Habit[]>({
    queryKey: habitKeys.list(params),
    queryFn: ({ signal }) => habitsApi.listHabits(params, signal),
    staleTime: 15_000,
  });

export const useHabit = (id: string | null) =>
  useQuery<Habit>({
    queryKey: habitKeys.detail(id ?? ''),
    queryFn: ({ signal }) => habitsApi.getHabit(id as string, signal),
    enabled: Boolean(id),
    staleTime: 15_000,
  });

export const useHabitLogs = (id: string | null, from?: string, to?: string) =>
  useQuery({
    queryKey: habitKeys.logs(id ?? '', from, to),
    queryFn: ({ signal }) => habitsApi.listLogs(id as string, from, to, signal),
    enabled: Boolean(id),
    staleTime: 30_000,
  });

export const useHabitStreak = (id: string | null) =>
  useQuery({
    queryKey: habitKeys.streak(id ?? ''),
    queryFn: ({ signal }) => habitsApi.getStreak(id as string, signal),
    enabled: Boolean(id),
    staleTime: 60_000,
  });

export const useHabitAnalytics = (id: string | null, weeks = 12) =>
  useQuery({
    queryKey: habitKeys.analytics(id ?? '', weeks),
    queryFn: ({ signal }) => habitsApi.getAnalytics(id as string, weeks, signal),
    enabled: Boolean(id),
    staleTime: 60_000,
  });

export const useCreateHabit = () => {
  const qc = useQueryClient();
  return useMutation<Habit, Error, CreateHabitPayload>({
    mutationFn: habitsApi.createHabit,
    onSuccess: () => qc.invalidateQueries({ queryKey: habitKeys.all }),
  });
};

export const useUpdateHabit = () => {
  const qc = useQueryClient();
  return useMutation<Habit, Error, { id: string; payload: UpdateHabitPayload }>({
    mutationFn: ({ id, payload }) => habitsApi.updateHabit(id, payload),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: habitKeys.lists() });
      qc.invalidateQueries({ queryKey: habitKeys.detail(id) });
    },
  });
};

export const useDeleteHabit = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: habitsApi.deleteHabit,
    onSuccess: () => qc.invalidateQueries({ queryKey: habitKeys.all }),
  });
};

export const useLogHabit = () => {
  const qc = useQueryClient();
  return useMutation<
    { id: string },
    Error,
    { id: string; occurredOn: string; count?: number; note?: string }
  >({
    mutationFn: ({ id, occurredOn, count, note }) =>
      habitsApi.logHabit(id, occurredOn, count, note),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: habitKeys.logs(id) });
      qc.invalidateQueries({ queryKey: habitKeys.streak(id) });
      qc.invalidateQueries({ queryKey: habitKeys.analytics(id, 12) });
    },
  });
};

export const useUnlogHabit = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, { id: string; occurredOn: string }>({
    mutationFn: ({ id, occurredOn }) => habitsApi.unlogHabit(id, occurredOn),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: habitKeys.logs(id) });
      qc.invalidateQueries({ queryKey: habitKeys.streak(id) });
      qc.invalidateQueries({ queryKey: habitKeys.analytics(id, 12) });
    },
  });
};
