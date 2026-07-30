/**
 * Habit domain types — mirrors DATABASE.md habits + habit_logs tables.
 */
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
  occurredOn: string; // ISO date YYYY-MM-DD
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
  weekLabel: string;      // "Jul 14"
  weekStart: string;      // YYYY-MM-DD
  completedDays: number;
  targetDays: number;
  completionRate: number; // 0-100
}