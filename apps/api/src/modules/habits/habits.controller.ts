import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok, type ResponseMeta } from '@/utils/http';
import type { HabitsService } from './habits.service';
import type {
  AnalyticsQuery,
  CreateHabitDto,
  ListHabitsQuery,
  LogHabitDto,
  UpdateHabitDto,
} from './habits.schema';

export const createHabitsController = (service: HabitsService) => {
  const uid = (req: Request) => {
    if (!req.user) throw new Error('Authenticated user required');
    return req.user.id;
  };

  return {
    list: asyncHandler(async (req: Request, res: Response) => {
      const userId = uid(req);
      const q = req.query as unknown as ListHabitsQuery;
      const result = await service.list({ userId, ...q });
      const meta: ResponseMeta | undefined = result.nextCursor
        ? { requestId: req.id as string, pagination: { nextCursor: result.nextCursor, hasMore: true } }
        : undefined;
      return ok(res, result.items, meta);
    }),

    get: asyncHandler(async (req: Request, res: Response) => {
      const habit = await service.get({ userId: uid(req), id: req.params.id as string });
      return ok(res, habit);
    }),

    create: asyncHandler(async (req: Request, res: Response) => {
      const body = req.body as CreateHabitDto;
      const habit = await service.create({ userId: uid(req), ...body });
      return created(res, habit);
    }),

    update: asyncHandler(async (req: Request, res: Response) => {
      const body = req.body as UpdateHabitDto;
      const habit = await service.update({ userId: uid(req), id: req.params.id as string, ...body });
      return ok(res, habit);
    }),

    remove: asyncHandler(async (req: Request, res: Response) => {
      await service.remove({ userId: uid(req), id: req.params.id as string });
      return noContent(res);
    }),

    log: asyncHandler(async (req: Request, res: Response) => {
      const body = req.body as LogHabitDto;
      const log = await service.log({ userId: uid(req), id: req.params.id as string, ...body });
      return created(res, log);
    }),

    unlog: asyncHandler(async (req: Request, res: Response) => {
      await service.unlog({
        userId: uid(req),
        id: req.params.id as string,
        occurredOn: req.params.date as string,
      });
      return noContent(res);
    }),

    listLogs: asyncHandler(async (req: Request, res: Response) => {
      const q = req.query as { from?: string; to?: string };
      const logs = await service.listLogs({
        userId: uid(req),
        id: req.params.id as string,
        from: q.from,
        to: q.to,
      });
      return ok(res, logs);
    }),

    streak: asyncHandler(async (req: Request, res: Response) => {
      const data = await service.streak({ userId: uid(req), id: req.params.id as string });
      return ok(res, data);
    }),

    analytics: asyncHandler(async (req: Request, res: Response) => {
      const q = req.query as unknown as AnalyticsQuery;
      const data = await service.analytics({
        userId: uid(req),
        id: req.params.id as string,
        weeks: q.weeks,
      });
      return ok(res, data);
    }),
  };
};