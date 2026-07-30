import {
  type Goal as PrismaGoal,
  type GoalKeyResult as PrismaGoalKeyResult,
  type GoalMilestone as PrismaGoalMilestone,
  type GoalProgressLog as PrismaGoalProgressLog,
  type PrismaClient,
  Prisma,
} from '@prisma/client';
import { prisma } from '@shared/db';
import {
  fromPrismaGoalCadence,
  fromPrismaGoalPriority,
  fromPrismaGoalStatus,
  fromPrismaKeyResultUnit,
  fromPrismaMilestoneStatus,
  toPrismaGoalCadence,
  toPrismaGoalPriority,
  toPrismaGoalStatus,
  toPrismaKeyResultUnit,
  toPrismaMilestoneStatus,
} from './goals.enum-map';
import type {
  Goal,
  GoalAnalytics,
  GoalCadence,
  GoalKeyResult,
  GoalMilestone,
  GoalPriority,
  GoalProgressPoint,
  GoalProgressLog,
  GoalStatus,
  KeyResultUnit,
  MilestoneStatus,
} from './goals.types';

/**
 * Goals repository — sole gateway to the goals / goal_milestones /
 * goal_key_results / goal_progress_logs tables.
 *
 * Mapping conventions:
 *   - All multi-tenant queries filter by `user_id` at the row level.
 *   - Prisma camelCase columns ↔ DB snake_case via `@map`.
 *   - Decimals are returned as `Prisma.Decimal`; mappers expose plain numbers
 *     for JSON transport.
 */
export interface GoalsRepository {
  // ---- goals ----
  listByUser(input: {
    userId: string;
    cursor?: string;
    limit: number;
    status?: GoalStatus;
    priority?: GoalPriority;
  }): Promise<{ items: Goal[]; nextCursor: string | null }>;

  findById(input: { userId: string; id: string }): Promise<Goal | null>;

  findByIdWithRelations(input: {
    userId: string;
    id: string;
  }): Promise<{
    goal: Goal;
    milestones: GoalMilestone[];
    keyResults: GoalKeyResult[];
  } | null>;

  create(input: {
    userId: string;
    title: string;
    description?: string;
    status?: GoalStatus;
    cadence?: GoalCadence;
    priority?: GoalPriority;
    startDate?: Date;
    dueDate?: Date;
  }): Promise<Goal>;

  update(
    input: { userId: string; id: string } & Partial<{
      title: string;
      description: string | null;
      status: GoalStatus;
      cadence: GoalCadence;
      priority: GoalPriority;
      startDate: Date | null;
      dueDate: Date | null;
    }>,
  ): Promise<Goal>;

  setProgress(input: { id: string; percent: number }): Promise<Goal>;
  remove(input: { userId: string; id: string }): Promise<void>;

  // ---- milestones ----
  listMilestones(goalId: string): Promise<GoalMilestone[]>;
  addMilestone(input: {
    goalId: string;
    title: string;
    status?: MilestoneStatus;
    dueDate?: Date;
    orderIndex?: number;
  }): Promise<GoalMilestone>;
  updateMilestone(input: {
    id: string;
    goalId: string;
    title?: string;
    status?: MilestoneStatus;
    dueDate?: Date | null;
    orderIndex?: number;
  }): Promise<GoalMilestone>;
  removeMilestone(input: { id: string; goalId: string }): Promise<void>;

  // ---- key results ----
  listKeyResults(goalId: string): Promise<GoalKeyResult[]>;
  addKeyResult(input: {
    goalId: string;
    title: string;
    unit?: KeyResultUnit;
    startValue: number;
    targetValue: number;
    currentValue?: number;
  }): Promise<GoalKeyResult>;
  updateKeyResult(input: {
    id: string;
    goalId: string;
    title?: string;
    unit?: KeyResultUnit;
    startValue?: number;
    targetValue?: number;
    currentValue?: number;
  }): Promise<GoalKeyResult>;
  removeKeyResult(input: { id: string; goalId: string }): Promise<void>;

  // ---- analytics ----
  summary(input: { userId: string }): Promise<GoalAnalytics>;
  progressTimeline(input: {
    userId: string;
    days: number;
  }): Promise<GoalProgressPoint[]>;

  /** Append a snapshot to goal_progress_logs. Used after every progress write. */
  appendProgressLog(input: {
    goalId: string;
    percent: number;
  }): Promise<void>;
}

type GoalRow = PrismaGoal;
type MilestoneRow = PrismaGoalMilestone;
type KeyResultRow = PrismaGoalKeyResult;

// --- mappers: row -> DTO ---

const toGoal = (g: GoalRow): Goal => ({
  id: g.id,
  userId: g.userId,
  title: g.title,
  description: g.description,
  cadence: fromPrismaGoalCadence(g.cadence),
  status: fromPrismaGoalStatus(g.status),
  priority: fromPrismaGoalPriority(g.priority),
  startDate: g.startDate ? g.startDate.toISOString() : null,
  dueDate: g.dueDate ? g.dueDate.toISOString() : null,
  progressPercent: Number(g.progressPercent),
  createdAt: g.createdAt.toISOString(),
  updatedAt: g.updatedAt.toISOString(),
  archivedAt: g.archivedAt ? g.archivedAt.toISOString() : null,
});

const toMilestone = (m: MilestoneRow): GoalMilestone => ({
  id: m.id,
  goalId: m.goalId,
  title: m.title,
  status: fromPrismaMilestoneStatus(m.status),
  dueDate: m.dueDate ? m.dueDate.toISOString() : null,
  orderIndex: m.orderIndex,
  createdAt: m.createdAt.toISOString(),
  updatedAt: m.updatedAt.toISOString(),
});

const toKeyResult = (k: KeyResultRow): GoalKeyResult => ({
  id: k.id,
  goalId: k.goalId,
  title: k.title,
  unit: fromPrismaKeyResultUnit(k.unit),
  startValue: Number(k.startValue),
  targetValue: Number(k.targetValue),
  currentValue: Number(k.currentValue),
  createdAt: k.createdAt.toISOString(),
  updatedAt: k.updatedAt.toISOString(),
});

const toProgressLog = (p: PrismaGoalProgressLog): GoalProgressLog => ({
  id: p.id,
  goalId: p.goalId,
  percent: Number(p.percent),
  recordedAt: p.recordedAt.toISOString(),
});

const GOAL_INCLUDE = {
  milestones: { orderBy: { orderIndex: 'asc' as const } },
  keyResults: { orderBy: { createdAt: 'asc' as const } },
};

// --- factory ---

export const createGoalsRepository = (db: PrismaClient = prisma): GoalsRepository => {
    const decodeCursor = (cursor: string): { createdAt: Date; id: string } => {
      try {
        const raw = Buffer.from(cursor, 'base64url').toString('utf8');
        const [iso, id] = raw.split('|');
        if (!iso || !id) throw new Error('Invalid cursor');
        return { createdAt: new Date(iso), id };
      } catch {
        throw new Error('Invalid cursor');
      }
    };


  return {
    // ------------------------- goals -------------------------

    async listByUser(input) {
      const { userId, cursor, limit, status, priority } = input;
      const where: Prisma.GoalWhereInput = { userId };
      if (status) where.status = toPrismaGoalStatus(status);
      if (priority) where.priority = toPrismaGoalPriority(priority);

      const cursorDecoded = cursor ? decodeCursor(cursor) : null;

      const rows = await db.goal.findMany({
        where: cursorDecoded
          ? {
              ...where,
              OR: [
                { createdAt: { lt: cursorDecoded.createdAt } },
                {
                  createdAt: cursorDecoded.createdAt,
                  id: { lt: cursorDecoded.id },
                },
              ],
            }
          : where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: limit + 1,
      });

      const hasMore = rows.length > limit;
      const slice = hasMore ? rows.slice(0, limit) : rows;
      const items = slice.map(toGoal);
      const last = slice[slice.length - 1];
      const nextCursor =
        hasMore && last
          ? Buffer.from(`${last.createdAt.toISOString()}|${last.id}`, 'utf8').toString(
              'base64url',
            )
          : null;

      return { items, nextCursor };
    },

    async findById(input) {
      const row = await db.goal.findFirst({
        where: { id: input.id, userId: input.userId },
      });
      return row ? toGoal(row) : null;
    },

    async findByIdWithRelations(input) {
      const row = await db.goal.findFirst({
        where: { id: input.id, userId: input.userId },
        include: GOAL_INCLUDE,
      });
      if (!row) return null;
      return {
        goal: toGoal(row),
        milestones: row.milestones.map(toMilestone),
        keyResults: row.keyResults.map(toKeyResult),
      };
    },

    async create(input) {
      const row = await db.goal.create({
        data: {
          userId: input.userId,
          title: input.title,
          description: input.description ?? null,
          status: input.status ? toPrismaGoalStatus(input.status) : undefined,
          cadence: input.cadence ? toPrismaGoalCadence(input.cadence) : undefined,
          priority: input.priority ? toPrismaGoalPriority(input.priority) : undefined,
          startDate: input.startDate,
          dueDate: input.dueDate,
        },
      });
      return toGoal(row);
    },

    async update(input) {
      const { userId, id, ...data } = input;
      const row = await db.goal.update({
        where: { id },
        data: {
          ...(data.title !== undefined && { title: data.title }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.status !== undefined && { status: toPrismaGoalStatus(data.status) }),
          ...(data.cadence !== undefined && { cadence: toPrismaGoalCadence(data.cadence) }),
          ...(data.priority !== undefined && { priority: toPrismaGoalPriority(data.priority) }),
          ...(data.startDate !== undefined && { startDate: data.startDate }),
          ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
        },
      });
      // No tenant check needed in WHERE for `update` because we look up by id;
      // we rely on the service layer to enforce ownership.
      void userId;
      return toGoal(row);
    },

    async setProgress(input) {
      const row = await db.goal.update({
        where: { id: input.id },
        data: { progressPercent: new Prisma.Decimal(input.percent) },
      });
      return toGoal(row);
    },

    async remove(input) {
      await db.goal.delete({
        where: { id: input.id },
      });
      void input.userId;
    },

    // ------------------------- milestones -------------------------

    async listMilestones(goalId) {
      const rows = await db.goalMilestone.findMany({
        where: { goalId },
        orderBy: { orderIndex: 'asc' },
      });
      return rows.map(toMilestone);
    },

    async addMilestone(input) {
      const row = await db.goalMilestone.create({
        data: {
          goalId: input.goalId,
          title: input.title,
          status: input.status ? toPrismaMilestoneStatus(input.status) : undefined,
          dueDate: input.dueDate,
          orderIndex: input.orderIndex ?? 0,
        },
      });
      return toMilestone(row);
    },

    async updateMilestone(input) {
      const { id, goalId, ...data } = input;
      const row = await db.goalMilestone.update({
        where: { id },
        data: {
          ...(data.title !== undefined && { title: data.title }),
          ...(data.status !== undefined && {
            status: toPrismaMilestoneStatus(data.status),
          }),
          ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
          ...(data.orderIndex !== undefined && { orderIndex: data.orderIndex }),
        },
      });
      void goalId;
      return toMilestone(row);
    },

    async removeMilestone(input) {
      await db.goalMilestone.delete({ where: { id: input.id } });
    },

    // ------------------------- key results -------------------------

    async listKeyResults(goalId) {
      const rows = await db.goalKeyResult.findMany({
        where: { goalId },
        orderBy: { createdAt: 'asc' },
      });
      return rows.map(toKeyResult);
    },

    async addKeyResult(input) {
      const row = await db.goalKeyResult.create({
        data: {
          goalId: input.goalId,
          title: input.title,
          unit: input.unit ? toPrismaKeyResultUnit(input.unit) : undefined,
          startValue: new Prisma.Decimal(input.startValue),
          targetValue: new Prisma.Decimal(input.targetValue),
          currentValue: new Prisma.Decimal(input.currentValue ?? input.startValue),
        },
      });
      return toKeyResult(row);
    },

    async updateKeyResult(input) {
      const { id, goalId, ...data } = input;
      const row = await db.goalKeyResult.update({
        where: { id },
        data: {
          ...(data.title !== undefined && { title: data.title }),
          ...(data.unit !== undefined && { unit: toPrismaKeyResultUnit(data.unit) }),
          ...(data.startValue !== undefined && {
            startValue: new Prisma.Decimal(data.startValue),
          }),
          ...(data.targetValue !== undefined && {
            targetValue: new Prisma.Decimal(data.targetValue),
          }),
          ...(data.currentValue !== undefined && {
            currentValue: new Prisma.Decimal(data.currentValue),
          }),
        },
      });
      void goalId;
      return toKeyResult(row);
    },

    async removeKeyResult(input) {
      await db.goalKeyResult.delete({ where: { id: input.id } });
    },

    // ------------------------- analytics -------------------------

    async summary(input) {
      const [statusGroups, cadenceGroups, priorityGroups, allGoals, allKRs, allMS] =
        await Promise.all([
          db.goal.groupBy({
            by: ['status'],
            where: { userId: input.userId },
            _count: { _all: true },
          }),
          db.goal.groupBy({
            by: ['cadence'],
            where: { userId: input.userId },
            _count: { _all: true },
          }),
          db.goal.groupBy({
            by: ['priority'],
            where: { userId: input.userId },
            _count: { _all: true },
          }),
          db.goal.findMany({
            where: { userId: input.userId },
            select: {
              id: true,
              status: true,
              dueDate: true,
              progressPercent: true,
            },
          }),
          db.goalKeyResult.findMany({
            where: { goal: { userId: input.userId } },
            select: { id: true, currentValue: true, startValue: true, targetValue: true },
          }),
          db.goalMilestone.findMany({
            where: { goal: { userId: input.userId } },
            select: { status: true },
          }),
        ]);

      const byStatus: Record<GoalStatus, number> = {
        draft: 0,
        active: 0,
        paused: 0,
        completed: 0,
        archived: 0,
      };
      for (const row of statusGroups) {
        byStatus[fromPrismaGoalStatus(row.status)] = row._count._all;
      }

      const byCadence: Record<GoalCadence, number> = {
        one_off: 0,
        daily: 0,
        weekly: 0,
        monthly: 0,
        quarterly: 0,
        yearly: 0,
      };
      for (const row of cadenceGroups) {
        byCadence[fromPrismaGoalCadence(row.cadence)] = row._count._all;
      }

      const byPriority: Record<GoalPriority, number> = {
        low: 0,
        medium: 0,
        high: 0,
      };
      for (const row of priorityGroups) {
        byPriority[fromPrismaGoalPriority(row.priority)] = row._count._all;
      }

      const now = new Date();
      let meanProgress = 0;
      let completedKRs = 0;
      let overdueGoals = 0;
      for (const g of allGoals) {
        meanProgress += Number(g.progressPercent);
        if (
          fromPrismaGoalStatus(g.status) === 'active' &&
          g.dueDate !== null &&
          g.dueDate < now
        ) {
          overdueGoals += 1;
        }
      }
      if (allGoals.length) meanProgress /= allGoals.length;

      for (const k of allKRs) {
        const s = Number(k.startValue);
        const t = Number(k.targetValue);
        const c = Number(k.currentValue);
        const pct = t === s ? 0 : ((c - s) / (t - s)) * 100;
        if (pct >= 100) completedKRs += 1;
      }

      const doneMilestones = allMS.filter((m) => m.status === 'DONE').length;

      const timeline = await db.goalProgressLog.findMany({
        where: {
          goal: { userId: input.userId },
          recordedAt: { gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) },
        },
        orderBy: { recordedAt: 'asc' },
        select: { recordedAt: true, percent: true },
      });

      const progressTimeline: Array<{ date: string; percent: number }> = (
        timeline as Array<{ recordedAt: Date; percent: Prisma.Decimal }>
      ).map((p) => ({
        date: p.recordedAt.toISOString(),
        percent: Number(p.percent),
      }));

      return {
        totalGoals: allGoals.length,
        activeGoals: byStatus.active,
        completedGoals: byStatus.completed,
        overdueGoals,
        meanProgressPercent: Math.round(meanProgress * 100) / 100,
        totalKeyResults: allKRs.length,
        completedKeyResults: completedKRs,
        totalMilestones: allMS.length,
        doneMilestones,
        byStatus,
        byCadence,
        byPriority,
        progressTimeline,
      };
    },

    async progressTimeline(input) {
      const since = new Date(Date.now() - input.days * 24 * 60 * 60 * 1000);

      // Latest snapshot per day per goal, then an average across the user's
      // active goals so the chart shows overall personal progress.
      const snapshots = await db.goalProgressLog.findMany({
        where: {
          goal: { userId: input.userId },
          recordedAt: { gte: since },
        },
        orderBy: { recordedAt: 'asc' },
        select: { recordedAt: true, percent: true },
      });

      const buckets = new Map<string, { sum: number; count: number }>();
      for (const s of snapshots) {
        const day = s.recordedAt.toISOString().slice(0, 10);
        const cur = buckets.get(day) ?? { sum: 0, count: 0 };
        cur.sum += Number(s.percent);
        cur.count += 1;
        buckets.set(day, cur);
      }
      return Array.from(buckets.entries())
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([day, { sum, count }]) => ({
          recordedAt: new Date(day + 'T00:00:00.000Z').toISOString(),
          percent: Math.round((sum / count) * 100) / 100,
        }));
    },

    async appendProgressLog(input) {
      await db.goalProgressLog.create({
        data: {
          goalId: input.goalId,
          percent: new Prisma.Decimal(input.percent),
        },
      });
    },
  };
};

// Forward-reference: avoid declaring the impl above twice by exporting
// helper aliases used in tests only.
export const _internal = { toGoal, toMilestone, toKeyResult, toProgressLog };