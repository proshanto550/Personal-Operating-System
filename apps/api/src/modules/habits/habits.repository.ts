import type { Habit, HabitLog } from './habits.types';

export interface HabitsRepository {
  listByUser(input: {
    userId: string;
    cursor?: string;
    limit: number;
    status?: Habit['status'];
  }): Promise<{ items: Habit[]; nextCursor: string | null }>;
  findById(input: { userId: string; id: string }): Promise<Habit | null>;
  create(input: { userId: string } & Omit<Habit, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'archivedAt'>): Promise<Habit>;
  update(input: { userId: string; id: string } & Partial<Habit>): Promise<Habit>;
  remove(input: { userId: string; id: string }): Promise<void>;

  // logs
  appendLog(input: Omit<HabitLog, 'id' | 'createdAt'>): Promise<HabitLog>;
  listLogs(input: { habitId: string; userId: string; from?: string; to?: string }): Promise<HabitLog[]>;
  removeLog(input: { id: string; userId: string }): Promise<void>;
}

export const createHabitsRepository = (): HabitsRepository => {
  throw new Error('habits.repository not implemented');
};