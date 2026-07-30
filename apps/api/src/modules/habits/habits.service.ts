import type { HabitsRepository } from './habits.repository';
import type { Habit, HabitLog, HabitStreak, HabitAnalytics } from './habits.types';
import type {
  CreateHabitDto,
  ListHabitsQuery,
  LogHabitDto,
  UpdateHabitDto,
} from './habits.schema';
import { NotFoundError } from '@/shared/errors';

export interface HabitsService {
  list(input: { userId: string } & ListHabitsQuery): Promise<{ items: Habit[]; nextCursor: string | null }>;
  get(input: { userId: string; id: string }): Promise<Habit>;
  create(input: { userId: string } & CreateHabitDto): Promise<Habit>;
  update(input: { userId: string; id: string } & UpdateHabitDto): Promise<Habit>;
  remove(input: { userId: string; id: string }): Promise<void>;
  log(input: { userId: string; id: string } & LogHabitDto): Promise<HabitLog>;
  unlog(input: { userId: string; id: string; occurredOn: string }): Promise<void>;
  listLogs(input: { userId: string; id: string; from?: string; to?: string }): Promise<HabitLog[]>;
  streak(input: { userId: string; id: string }): Promise<HabitStreak>;
  analytics(input: { userId: string; id: string; weeks?: number }): Promise<HabitAnalytics[]>;
}

// ── Streak Calculation ─────────────────────────────────────────────────────

function calcStreak(sortedDates: string[]): { current: number; longest: number } {
  if (sortedDates.length === 0) return { current: 0, longest: 0 };

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  })();

  const dateSet = new Set(sortedDates);
  const sorted = [...sortedDates].sort();

  // Longest streak
  let longest = 1;
  let running = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]!);
    const curr = new Date(sorted[i]!);
    const diff = (curr.getTime() - prev.getTime()) / 86400000;
    if (diff === 1) {
      running++;
      if (running > longest) longest = running;
    } else {
      running = 1;
    }
  }

  // Current streak (walk backwards from today)
  let current = 0;
  const startDate = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : null;
  if (startDate) {
    let check = new Date(startDate);
    while (dateSet.has(check.toISOString().slice(0, 10))) {
      current++;
      check.setDate(check.getDate() - 1);
    }
  }

  return { current, longest };
}

// ── Analytics Calculation ──────────────────────────────────────────────────

function calcWeeklyAnalytics(
  logDates: string[],
  targetPerWeek: number | null,
  weeks: number,
): HabitAnalytics[] {
  const now = new Date();
  const result: HabitAnalytics[] = [];

  for (let w = weeks - 1; w >= 0; w--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() - w * 7);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const weekStartStr = weekStart.toISOString().slice(0, 10);
    const weekEndStr = weekEnd.toISOString().slice(0, 10);
    const count = logDates.filter((d) => d >= weekStartStr && d <= weekEndStr).length;
    const target = targetPerWeek ?? 7;
    const completionRate = Math.min(100, Math.round((count / target) * 100));

    result.push({
      weekLabel: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      weekStart: weekStartStr,
      completedDays: count,
      targetDays: target,
      completionRate,
    });
  }

  return result;
}

// ── Factory ────────────────────────────────────────────────────────────────

export const createHabitsService = (repo: HabitsRepository): HabitsService => ({
  async list({ userId, cursor, limit, status }) {
    return repo.listByUser({ userId, cursor, limit, status });
  },

  async get({ userId, id }) {
    const habit = await repo.findById({ userId, id });
    if (!habit) throw new NotFoundError(`Habit ${id} not found`);
    return habit;
  },

  async create({ userId, title, description, frequency, targetPerWeek, color, icon, status }) {
    return repo.create({
      userId,
      title,
      description,
      frequency: frequency ?? 'daily',
      targetPerWeek,
      color,
      icon,
      status: status ?? 'active',
    });
  },

  async update({ userId, id, ...patch }) {
    const habit = await repo.findById({ userId, id });
    if (!habit) throw new NotFoundError(`Habit ${id} not found`);
    return repo.update({ userId, id, ...patch });
  },

  async remove({ userId, id }) {
    const habit = await repo.findById({ userId, id });
    if (!habit) throw new NotFoundError(`Habit ${id} not found`);
    await repo.remove({ userId, id });
  },

  async log({ userId, id, occurredOn, count, note }) {
    const habit = await repo.findById({ userId, id });
    if (!habit) throw new NotFoundError(`Habit ${id} not found`);
    return repo.appendLog({ habitId: id, userId, occurredOn, count: count ?? 1, note });
  },

  async unlog({ userId, id, occurredOn }) {
    const habit = await repo.findById({ userId, id });
    if (!habit) throw new NotFoundError(`Habit ${id} not found`);
    await repo.removeLog({ habitId: id, userId, occurredOn });
  },

  async listLogs({ userId, id, from, to }) {
    const habit = await repo.findById({ userId, id });
    if (!habit) throw new NotFoundError(`Habit ${id} not found`);
    return repo.listLogs({ habitId: id, userId, from, to });
  },

  async streak({ userId, id }) {
    const habit = await repo.findById({ userId, id });
    if (!habit) throw new NotFoundError(`Habit ${id} not found`);

    const dates = await repo.getLogDates({ habitId: id, userId, days: 365 });
    const { current, longest } = calcStreak(dates);

    // completedThisWeek
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekStartStr = weekStart.toISOString().slice(0, 10);
    const todayStr = new Date().toISOString().slice(0, 10);
    const completedThisWeek = dates.filter((d) => d >= weekStartStr && d <= todayStr).length;

    return {
      habitId: id,
      currentStreak: current,
      longestStreak: longest,
      completedThisWeek,
      targetPerWeek: habit.targetPerWeek,
    };
  },

  async analytics({ userId, id, weeks = 12 }) {
    const habit = await repo.findById({ userId, id });
    if (!habit) throw new NotFoundError(`Habit ${id} not found`);
    const dates = await repo.getLogDates({ habitId: id, userId, days: weeks * 7 + 7 });
    return calcWeeklyAnalytics(dates, habit.targetPerWeek, weeks);
  },
});