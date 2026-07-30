import { NotFoundError } from '@shared/errors';
import { logger } from '@shared/logger';
import type { GoalsRepository } from './goals.repository';
import type {
  Goal,
  GoalAnalytics,
  GoalCadence,
  GoalKeyResult,
  GoalMilestone,
  GoalPriority,
  GoalProgressPoint,
  GoalStatus,
  KeyResultUnit,
  MilestoneStatus,
} from './goals.types';
import type {
  CreateGoalDto,
  CreateKeyResultDto,
  CreateMilestoneDto,
  ListGoalsQuery,
  UpdateGoalDto,
  UpdateKeyResultDto,
  UpdateMilestoneDto,
} from './goals.schema';

/**
 * Goals service — business rules; multi-tenant scoping lives here.
 *
 * Owns:
 *   - Ownership checks (a goal/milestone/KR is always scoped to req.user.id).
 *   - Progress rollup computation (mean KR completion %, clamped 0..100).
 *   - Side-effects after writes: re-rolling goal.progressPercent and
 *     appending a progress log so analytics stays fresh.
 *   - Status transitions (e.g. marking "completed" when mean progress = 100).
 */
export interface GoalsService {
  // goals
  list(
    input: { userId: string } & ListGoalsQuery,
  ): Promise<{ items: Goal[]; nextCursor: string | null }>;
  get(input: { userId: string; id: string }): Promise<Goal>;
  getWithRelations(input: { userId: string; id: string }): Promise<{
    goal: Goal;
    milestones: GoalMilestone[];
    keyResults: Array<GoalKeyResult & { progressPercent: number }>;
  }>;
  create(input: { userId: string } & CreateGoalDto): Promise<Goal>;
  update(
    input: { userId: string; id: string } & UpdateGoalDto,
  ): Promise<Goal>;
  remove(input: { userId: string; id: string }): Promise<void>;

  // milestones
  addMilestone(
    input: { userId: string; goalId: string } & CreateMilestoneDto,
  ): Promise<GoalMilestone>;
  updateMilestone(input: {
    userId: string;
    goalId: string;
    milestoneId: string;
  } & UpdateMilestoneDto): Promise<GoalMilestone>;
  removeMilestone(input: {
    userId: string;
    goalId: string;
    milestoneId: string;
  }): Promise<void>;

  // key results
  addKeyResult(
    input: { userId: string; goalId: string } & CreateKeyResultDto,
  ): Promise<GoalKeyResult>;
  updateKeyResult(input: {
    userId: string;
    goalId: string;
    keyResultId: string;
  } & UpdateKeyResultDto): Promise<GoalKeyResult>;
  removeKeyResult(input: {
    userId: string;
    goalId: string;
    keyResultId: string;
  }): Promise<void>;

  // analytics
  summary(input: { userId: string }): Promise<GoalAnalytics>;
  progressTimeline(input: {
    userId: string;
    days: number;
  }): Promise<GoalProgressPoint[]>;
}

// --- progress calculation helpers ---

const clamp = (n: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, n));

/**
 * Per-KR completion percent.
 *   - `percent` unit: clamp 0..100 directly off currentValue.
 *   - `boolean` unit: 100 if current >= target, else 0.
 *   - numeric/currency: (current - start) / (target - start) * 100.
 */
export const computeKeyResultPercent = (kr: GoalKeyResult): number => {
  const start = Number(kr.startValue);
  const target = Number(kr.targetValue);
  const current = Number(kr.currentValue);
  if (kr.unit === 'percent') return clamp(current, 0, 100);
  if (kr.unit === 'boolean') return current >= target ? 100 : 0;
  if (target === start) return 0;
  return clamp(((current - start) / (target - start)) * 100, 0, 100);
};

const meanOf = (nums: number[]): number =>
  nums.length === 0 ? 0 : nums.reduce((a, b) => a + b, 0) / nums.length;

const round2 = (n: number): number => Math.round(n * 100) / 100;

export const createGoalsService = (repo: GoalsRepository): GoalsService => {
  /** Verify the goal exists and belongs to the user; return it. */
  const ensureGoal = async (userId: string, id: string): Promise<Goal> => {
    const goal = await repo.findById({ userId, id });
    if (!goal) throw new NotFoundError('Goal');
    return goal;
  };

  /** Verify a milestone exists, belongs to a goal owned by the user. */
  const ensureMilestone = async (
    userId: string,
    goalId: string,
    milestoneId: string,
  ): Promise<GoalMilestone> => {
    const goal = await ensureGoal(userId, goalId);
    const list = await repo.listMilestones(goal.id);
    const m = list.find((x) => x.id === milestoneId);
    if (!m) throw new NotFoundError('Milestone');
    return m;
  };

  /** Verify a key result exists, belongs to a goal owned by the user. */
  const ensureKeyResult = async (
    userId: string,
    goalId: string,
    keyResultId: string,
  ): Promise<GoalKeyResult> => {
    const goal = await ensureGoal(userId, goalId);
    const list = await repo.listKeyResults(goal.id);
    const k = list.find((x) => x.id === keyResultId);
    if (!k) throw new NotFoundError('KeyResult');
    return k;
  };

  /**
   * Recompute and persist the cached `progressPercent` on the goal, then
   * append a progress-log entry so the timeline chart picks it up.
   */
  const rollupProgress = async (userId: string, goalId: string): Promise<void> => {
    const goal = await ensureGoal(userId, goalId);
    const krs = await repo.listKeyResults(goal.id);
    const percent =
      krs.length === 0 ? 0 : round2(meanOf(krs.map(computeKeyResultPercent)));
    const updated = await repo.setProgress({ id: goal.id, percent });
    try {
      await repo.appendProgressLog({ goalId: goal.id, percent });
    } catch (err) {
      logger.warn({ err, goalId }, 'progress_log.append.failed');
    }
    // Auto-transition: if 100% complete, mark the goal completed.
    if (percent >= 100 && updated.status === 'active') {
      await repo.update({ userId, id: goal.id, status: 'completed' });
    }
  };

  return {
    // ------------------ goals ------------------

    async list(input) {
      return repo.listByUser({
        userId: input.userId,
        status: input.status as GoalStatus | undefined,
        priority: input.priority as GoalPriority | undefined,
        cursor: input.cursor,
        limit: input.limit,
      });
    },

    async get(input) {
      return ensureGoal(input.userId, input.id);
    },

    async getWithRelations(input) {
      const row = await repo.findByIdWithRelations({
        userId: input.userId,
        id: input.id,
      });
      if (!row) throw new NotFoundError('Goal');
      return {
        goal: row.goal,
        milestones: row.milestones,
        keyResults: row.keyResults.map((k) => ({
          ...k,
          progressPercent: round2(computeKeyResultPercent(k)),
        })),
      };
    },

    async create(input) {
      const goal = await repo.create({
        userId: input.userId,
        title: input.title,
        description: input.description,
        status: input.status as GoalStatus | undefined,
        cadence: input.cadence as GoalCadence | undefined,
        priority: input.priority as GoalPriority | undefined,
        startDate: input.startDate ? new Date(input.startDate) : undefined,
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      });
      return goal;
    },

    async update(input) {
      await ensureGoal(input.userId, input.id);
      const updated = await repo.update({
        userId: input.userId,
        id: input.id,
        title: input.title,
        description: input.description ?? undefined,
        status: input.status as GoalStatus | undefined,
        cadence: input.cadence as GoalCadence | undefined,
        priority: input.priority as GoalPriority | undefined,
        startDate:
          input.startDate === undefined
            ? undefined
            : input.startDate === null
              ? null
              : new Date(input.startDate),
        dueDate:
          input.dueDate === undefined
            ? undefined
            : input.dueDate === null
              ? null
              : new Date(input.dueDate),
      });
      return updated;
    },

    async remove(input) {
      await ensureGoal(input.userId, input.id);
      await repo.remove({ userId: input.userId, id: input.id });
    },

    // ------------------ milestones ------------------

    async addMilestone(input) {
      await ensureGoal(input.userId, input.goalId);
      const m = await repo.addMilestone({
        goalId: input.goalId,
        title: input.title,
        status: input.status as MilestoneStatus | undefined,
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        orderIndex: input.orderIndex,
      });
      return m;
    },

    async updateMilestone(input) {
      await ensureMilestone(input.userId, input.goalId, input.milestoneId);
      return repo.updateMilestone({
        id: input.milestoneId,
        goalId: input.goalId,
        title: input.title,
        status: input.status as MilestoneStatus | undefined,
        dueDate:
          input.dueDate === undefined
            ? undefined
            : input.dueDate === null
              ? null
              : new Date(input.dueDate),
        orderIndex: input.orderIndex,
      });
    },

    async removeMilestone(input) {
      await ensureMilestone(input.userId, input.goalId, input.milestoneId);
      await repo.removeMilestone({
        id: input.milestoneId,
        goalId: input.goalId,
      });
    },

    // ------------------ key results ------------------

    async addKeyResult(input) {
      await ensureGoal(input.userId, input.goalId);
      const target = Number(input.targetValue);
      const start = input.startValue === undefined ? 0 : Number(input.startValue);
      const kr = await repo.addKeyResult({
        goalId: input.goalId,
        title: input.title,
        unit: input.unit as KeyResultUnit | undefined,
        startValue: start,
        targetValue: target,
        currentValue: input.currentValue === undefined ? start : Number(input.currentValue),
      });
      await rollupProgress(input.userId, input.goalId);
      return kr;
    },

    async updateKeyResult(input) {
      await ensureKeyResult(input.userId, input.goalId, input.keyResultId);
      const updated = await repo.updateKeyResult({
        id: input.keyResultId,
        goalId: input.goalId,
        title: input.title,
        unit: input.unit as KeyResultUnit | undefined,
        startValue:
          input.startValue === undefined ? undefined : Number(input.startValue),
        targetValue:
          input.targetValue === undefined ? undefined : Number(input.targetValue),
        currentValue:
          input.currentValue === undefined
            ? undefined
            : Number(input.currentValue),
      });
      await rollupProgress(input.userId, input.goalId);
      return updated;
    },

    async removeKeyResult(input) {
      await ensureKeyResult(input.userId, input.goalId, input.keyResultId);
      await repo.removeKeyResult({
        id: input.keyResultId,
        goalId: input.goalId,
      });
      await rollupProgress(input.userId, input.goalId);
    },

    // ------------------ analytics ------------------

    async summary(input) {
      return repo.summary(input);
    },

    async progressTimeline(input) {
      return repo.progressTimeline(input);
    },
  };
};

export type GoalsServiceFactory = ReturnType<typeof createGoalsService>;