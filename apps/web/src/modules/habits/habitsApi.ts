import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/http';
import type { Habit, HabitAnalytics, HabitLog, HabitStatus, HabitStreak } from './habits.types';

export type CreateHabitPayload = {
  title: string;
  description?: string;
  frequency?: 'daily' | 'weekly' | 'custom';
  targetPerWeek?: number;
  color?: string;
  icon?: string;
  reminderAt?: string;
  status?: HabitStatus;
};

export type UpdateHabitPayload = Partial<CreateHabitPayload>;

export const habitsApi = {
  listHabits: (params: { status?: HabitStatus } = {}, signal?: AbortSignal): Promise<Habit[]> => {
    const q: Record<string, string> = {};
    if (params.status) q.status = params.status;
    return apiGet<Habit[]>('/habits', { params: Object.keys(q).length ? q : undefined, signal });
  },

  getHabit: (id: string, signal?: AbortSignal): Promise<Habit> =>
    apiGet<Habit>(`/habits/${id}`, { signal }),

  createHabit: (payload: CreateHabitPayload): Promise<Habit> =>
    apiPost<Habit, CreateHabitPayload>('/habits', payload),

  updateHabit: (id: string, payload: UpdateHabitPayload): Promise<Habit> =>
    apiPatch<Habit, UpdateHabitPayload>(`/habits/${id}`, payload),

  deleteHabit: (id: string): Promise<void> =>
    apiDelete<void>(`/habits/${id}`),

  // Logs
  logHabit: (id: string, occurredOn: string, count = 1, note?: string): Promise<HabitLog> =>
    apiPost<HabitLog>(`/habits/${id}/logs`, { occurredOn, count, note }),

  unlogHabit: (id: string, occurredOn: string): Promise<void> =>
    apiDelete<void>(`/habits/${id}/logs/${occurredOn}`),

  listLogs: (id: string, from?: string, to?: string, signal?: AbortSignal): Promise<HabitLog[]> =>
    apiGet<HabitLog[]>(`/habits/${id}/logs`, {
      signal,
      params: { ...(from ? { from } : {}), ...(to ? { to } : {}) },
    }),

  // Streak & Analytics
  getStreak: (id: string, signal?: AbortSignal): Promise<HabitStreak> =>
    apiGet<HabitStreak>(`/habits/${id}/streak`, { signal }),

  getAnalytics: (id: string, weeks = 12, signal?: AbortSignal): Promise<HabitAnalytics[]> =>
    apiGet<HabitAnalytics[]>(`/habits/${id}/analytics`, { params: { weeks }, signal }),
};
