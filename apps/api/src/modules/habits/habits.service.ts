import type { HabitsRepository } from './habits.repository';
import type { Habit, HabitStreak } from './habits.types';
import type {
  CreateHabitDto,
  ListHabitsQuery,
  LogHabitDto,
  UpdateHabitDto,
} from './habits.schema';

export interface HabitsService {
  list(input: { userId: string } & ListHabitsQuery): Promise<{ items: Habit[]; nextCursor: string | null }>;
  get(input: { userId: string; id: string }): Promise<Habit>;
  create(input: { userId: string } & CreateHabitDto): Promise<Habit>;
  update(input: { userId: string; id: string } & UpdateHabitDto): Promise<Habit>;
  remove(input: { userId: string; id: string }): Promise<void>;
  log(input: { userId: string; id: string } & LogHabitDto): Promise<void>;
  unlog(input: { userId: string; id: string; occurredOn: string }): Promise<void>;
  streak(input: { userId: string; id: string }): Promise<HabitStreak>;
}

export const createHabitsService = (_repo: HabitsRepository): HabitsService => {
  throw new Error('habits.service not implemented');
};