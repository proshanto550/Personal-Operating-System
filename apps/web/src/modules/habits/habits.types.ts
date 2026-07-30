export type HabitFrequency = 'daily' | 'weekly' | 'custom';
export type HabitStatus = 'active' | 'paused' | 'archived';

export interface Habit {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  frequency: HabitFrequency;
  targetPerWeek: number | null;
  color: string | null;
  icon: string | null;
  reminderAt: string | null;
  status: HabitStatus;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  userId: string;
  occurredOn: string;
  count: number;
  note: string | null;
  createdAt: string;
}

export interface HabitStreak {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  completedThisWeek: number;
  targetPerWeek: number | null;
}

export interface HabitAnalytics {
  weekLabel: string;
  weekStart: string;
  completedDays: number;
  targetDays: number;
  completionRate: number;
}
