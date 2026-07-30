import { Prisma } from '@prisma/client';
import { prisma } from '@shared/db';
import type { Habit, HabitFrequency, HabitLog, HabitStatus } from './habits.types';

// ── Mappers ────────────────────────────────────────────────────────────────

const FREQ_FROM_PRISMA: Record<string, HabitFrequency> = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  CUSTOM: 'custom',
};
const FREQ_TO_PRISMA: Record<HabitFrequency, string> = {
  daily: 'DAILY',
  weekly: 'WEEKLY',
  custom: 'CUSTOM',
};
const STATUS_FROM_PRISMA: Record<string, HabitStatus> = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  ARCHIVED: 'archived',
};
const STATUS_TO_PRISMA: Record<HabitStatus, string> = {
  active: 'ACTIVE',
  paused: 'PAUSED',
  archived: 'ARCHIVED',
};

type PrismaHabit = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  frequency: string;
  targetPerWeek: number | null;
  color: string | null;
  icon: string | null;
  reminderAt: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  archivedAt: Date | null;
};

type PrismaHabitLog = {
  id: string;
  habitId: string;
  userId: string;
  occurredOn: Date;
  count: number;
  note: string | null;
  createdAt: Date;
};

const toHabit = (row: PrismaHabit): Habit => ({
  id: row.id,
  userId: row.userId,
  title: row.title,
  description: row.description,
  frequency: FREQ_FROM_PRISMA[row.frequency] ?? 'daily',
  targetPerWeek: row.targetPerWeek,
  color: row.color,
  icon: row.icon,
  reminderAt: row.reminderAt,
  status: STATUS_FROM_PRISMA[row.status] ?? 'active',
  archivedAt: row.archivedAt ? row.archivedAt.toISOString() : null,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const toHabitLog = (row: PrismaHabitLog): HabitLog => ({
  id: row.id,
  habitId: row.habitId,
  userId: row.userId,
  occurredOn: row.occurredOn.toISOString().slice(0, 10),
  count: row.count,
  note: row.note,
  createdAt: row.createdAt.toISOString(),
});

// ── Repository Interface ───────────────────────────────────────────────────

export interface HabitsRepository {
  listByUser(input: {
    userId: string;
    cursor?: string;
    limit: number;
    status?: HabitStatus;
  }): Promise<{ items: Habit[]; nextCursor: string | null }>;

  findById(input: { userId: string; id: string }): Promise<Habit | null>;

  create(input: {
    userId: string;
    title: string;
    description?: string;
    frequency: HabitFrequency;
    targetPerWeek?: number;
    color?: string;
    icon?: string;
    reminderAt?: string;
    status: HabitStatus;
  }): Promise<Habit>;

  update(input: {
    userId: string;
    id: string;
    title?: string;
    description?: string;
    frequency?: HabitFrequency;
    targetPerWeek?: number;
    color?: string;
    icon?: string;
    reminderAt?: string;
    status?: HabitStatus;
  }): Promise<Habit>;

  remove(input: { userId: string; id: string }): Promise<void>;

  appendLog(input: {
    habitId: string;
    userId: string;
    occurredOn: string;
    count: number;
    note?: string;
  }): Promise<HabitLog>;

  listLogs(input: {
    habitId: string;
    userId: string;
    from?: string;
    to?: string;
  }): Promise<HabitLog[]>;

  removeLog(input: { habitId: string; userId: string; occurredOn: string }): Promise<void>;

  getLogDates(input: { habitId: string; userId: string; days: number }): Promise<string[]>;
}

// ── Prisma Implementation ──────────────────────────────────────────────────

export const createHabitsRepository = (): HabitsRepository => ({
  async listByUser({ userId, cursor, limit, status }) {
    const take = limit + 1;
    const where: Prisma.HabitWhereInput = {
      userId,
      archivedAt: status === 'archived' ? { not: null } : null,
      ...(status && status !== 'archived' ? { status: STATUS_TO_PRISMA[status] as any } : {}),
    };

    const rows = await prisma.habit.findMany({
      where,
      take,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { createdAt: 'desc' },
    });

    const hasMore = rows.length > limit;
    const slice = hasMore ? rows.slice(0, limit) : rows;
    const lastItem = hasMore ? slice[slice.length - 1] : undefined;

    return {
      items: slice.map(toHabit),
      nextCursor: lastItem ? lastItem.id : null,
    };
  },

  async findById({ userId, id }) {
    const row = await prisma.habit.findFirst({
      where: { id, userId },
    });
    return row ? toHabit(row) : null;
  },

  async create({ userId, title, description, frequency, targetPerWeek, color, icon, reminderAt, status }) {
    const row = await prisma.habit.create({
      data: {
        userId,
        title,
        description,
        frequency: FREQ_TO_PRISMA[frequency] as any,
        targetPerWeek,
        color,
        icon,
        reminderAt,
        status: STATUS_TO_PRISMA[status] as any,
      },
    });
    return toHabit(row);
  },

  async update({ userId, id, title, description, frequency, targetPerWeek, color, icon, reminderAt, status }) {
    const updateData: Prisma.HabitUpdateInput = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (frequency !== undefined) updateData.frequency = FREQ_TO_PRISMA[frequency] as any;
    if (targetPerWeek !== undefined) updateData.targetPerWeek = targetPerWeek;
    if (color !== undefined) updateData.color = color;
    if (icon !== undefined) updateData.icon = icon;
    if (reminderAt !== undefined) updateData.reminderAt = reminderAt;
    if (status !== undefined) {
      updateData.status = STATUS_TO_PRISMA[status] as any;
      if (status === 'archived') updateData.archivedAt = new Date();
      else updateData.archivedAt = null;
    }
    updateData.updatedAt = new Date();

    const row = await prisma.habit.update({
      where: { id },
      data: updateData,
    });
    return toHabit(row);
  },

  async remove({ userId, id }) {
    await prisma.habit.deleteMany({ where: { id, userId } });
  },

  async appendLog({ habitId, userId, occurredOn, count, note }) {
    const dateVal = new Date(occurredOn);
    const row = await prisma.habitLog.upsert({
      where: { habitId_occurredOn: { habitId, occurredOn: dateVal } },
      update: { count, note: note ?? null },
      create: { habitId, userId, occurredOn: dateVal, count, note: note ?? null },
    });
    return toHabitLog(row);
  },

  async listLogs({ habitId, userId, from, to }) {
    const rows = await prisma.habitLog.findMany({
      where: {
        habitId,
        userId,
        ...(from ? { occurredOn: { gte: new Date(from) } } : {}),
        ...(to ? { occurredOn: { lte: new Date(to) } } : {}),
      },
      orderBy: { occurredOn: 'desc' },
    });
    return rows.map(toHabitLog);
  },

  async removeLog({ habitId, userId, occurredOn }) {
    await prisma.habitLog.deleteMany({
      where: { habitId, userId, occurredOn: new Date(occurredOn) },
    });
  },

  async getLogDates({ habitId, userId, days }) {
    const from = new Date();
    from.setDate(from.getDate() - days);
    const rows = await prisma.habitLog.findMany({
      where: { habitId, userId, occurredOn: { gte: from } },
      select: { occurredOn: true },
      orderBy: { occurredOn: 'asc' },
    });
    return rows.map((r) => r.occurredOn.toISOString().slice(0, 10));
  },
});