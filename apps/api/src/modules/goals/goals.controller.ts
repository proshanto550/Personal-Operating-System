import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok, type ResponseMeta } from '@/utils/http';
import type { GoalsService } from './goals.service';
import type {
  AnalyticsQuery,
  CreateGoalDto,
  CreateKeyResultDto,
  CreateMilestoneDto,
  GoalIdParam,
  KeyResultIdParam,
  ListGoalsQuery,
  MilestoneIdParam,
  UpdateGoalDto,
  UpdateKeyResultDto,
  UpdateMilestoneDto,
} from './goals.schema';

/**
 * Goals controller — HTTP boundary. Maps DTOs to service calls.
 * All handlers use `asyncHandler` so rejected promises propagate to the
 * central error middleware (which maps AppError → RFC 7807 envelope).
 */
export const createGoalsController = (service: GoalsService) => {
  return {
    // ----------------------- goals -----------------------

    list: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const q = (req.query ?? {}) as unknown as ListGoalsQuery;
      const result = await service.list({
        userId,
        status: q.status,
        priority: q.priority,
        cursor: q.cursor,
        limit: q.limit,
      });
      const meta: ResponseMeta | undefined = result.nextCursor
        ? { requestId: req.id as string, pagination: { nextCursor: result.nextCursor, hasMore: true } }
        : undefined;
      return ok(res, result.items, meta);
    }),

    get: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id } = req.params as unknown as GoalIdParam;
      const goal = await service.get({ userId, id });
      return ok(res, goal);
    }),

    getWithRelations: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id } = req.params as unknown as GoalIdParam;
      const detail = await service.getWithRelations({ userId, id });
      return ok(res, detail);
    }),

    create: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const body = req.body as CreateGoalDto;
      const goal = await service.create({
        userId,
        title: body.title,
        description: body.description,
        cadence: body.cadence,
        status: body.status,
        priority: body.priority,
        startDate: body.startDate,
        dueDate: body.dueDate,
      });
      return created(res, goal);
    }),

    update: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id } = req.params as unknown as GoalIdParam;
      const body = req.body as UpdateGoalDto;
      const updated = await service.update({ userId, id, ...body });
      return ok(res, updated);
    }),

    remove: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id } = req.params as unknown as GoalIdParam;
      await service.remove({ userId, id });
      return noContent(res);
    }),

    // ----------------------- milestones -----------------------

    addMilestone: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id } = req.params as unknown as GoalIdParam;
      const body = req.body as CreateMilestoneDto;
      const m = await service.addMilestone({
        userId,
        goalId: id,
        title: body.title,
        status: body.status,
        dueDate: body.dueDate,
        orderIndex: body.orderIndex,
      });
      return created(res, m);
    }),

    updateMilestone: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id, milestoneId } = req.params as unknown as MilestoneIdParam;
      const body = req.body as UpdateMilestoneDto;
      const m = await service.updateMilestone({
        userId,
        goalId: id,
        milestoneId,
        ...body,
      });
      return ok(res, m);
    }),

    removeMilestone: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id, milestoneId } = req.params as unknown as MilestoneIdParam;
      await service.removeMilestone({ userId, goalId: id, milestoneId });
      return noContent(res);
    }),

    // ----------------------- key results -----------------------

    addKeyResult: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id } = req.params as unknown as GoalIdParam;
      const body = req.body as CreateKeyResultDto;
      const kr = await service.addKeyResult({
        userId,
        goalId: id,
        title: body.title,
        unit: body.unit,
        startValue: body.startValue,
        targetValue: body.targetValue,
        currentValue: body.currentValue,
      });
      return created(res, kr);
    }),

    updateKeyResult: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id, keyResultId } = req.params as unknown as KeyResultIdParam;
      const body = req.body as UpdateKeyResultDto;
      const kr = await service.updateKeyResult({
        userId,
        goalId: id,
        keyResultId,
        ...body,
      });
      return ok(res, kr);
    }),

    removeKeyResult: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const { id, keyResultId } = req.params as unknown as KeyResultIdParam;
      await service.removeKeyResult({ userId, goalId: id, keyResultId });
      return noContent(res);
    }),

    // ----------------------- analytics -----------------------

    summary: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const summary = await service.summary({ userId });
      return ok(res, summary);
    }),

    progressTimeline: asyncHandler(async (req: Request, res: Response) => {
      const userId = req.user!.id;
      const q = (req.query ?? {}) as unknown as AnalyticsQuery;
      const series = await service.progressTimeline({
        userId,
        days: q.days,
      });
      return ok(res, series);
    }),
  };
};

export type GoalsController = ReturnType<typeof createGoalsController>;