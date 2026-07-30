import type { Request, Response } from 'express';
import { asyncHandler } from '@utils/async-handler';
import { created, noContent, ok, type ResponseMeta } from '@utils/http';
import type { AuthUser } from '@/types/auth-context';
import type { TasksService } from './tasks.service';
import type {
  CreateSubtaskDto,
  CreateTaskDto,
  ListTasksQuery,
  ReorderTasksDto,
  UpdateSubtaskDto,
  UpdateTaskDto,
} from './tasks.schema';

export const createTasksController = (service: TasksService) => {
  const getUser = (req: Request): AuthUser => {
    if (!req.user) throw new Error('Authenticated user required');
    return req.user;
  };

  return {
    list: asyncHandler(async (req: Request, res: Response) => {
      const user = getUser(req);
      const query = req.query as unknown as ListTasksQuery;
      const result = await service.list({ userId: user.id, ...query });
      const meta: ResponseMeta | undefined = result.nextCursor
        ? { requestId: req.id as string, pagination: { nextCursor: result.nextCursor, hasMore: true } }
        : undefined;
      return ok(res, result.items, meta);
    }),

    get: asyncHandler(async (req: Request, res: Response) => {
      const user = getUser(req);
      const task = await service.get({ userId: user.id, id: req.params.id as string });
      return ok(res, task);
    }),

    create: asyncHandler(async (req: Request, res: Response) => {
      const user = getUser(req);
      const body = req.body as CreateTaskDto;
      const task = await service.create({ userId: user.id, ...body });
      return created(res, task);
    }),

    update: asyncHandler(async (req: Request, res: Response) => {
      const user = getUser(req);
      const body = req.body as UpdateTaskDto;
      const task = await service.update({ userId: user.id, id: req.params.id as string, ...body });
      return ok(res, task);
    }),

    remove: asyncHandler(async (req: Request, res: Response) => {
      const user = getUser(req);
      await service.remove({ userId: user.id, id: req.params.id as string });
      return noContent(res);
    }),

    reorder: asyncHandler(async (req: Request, res: Response) => {
      const user = getUser(req);
      const body = req.body as ReorderTasksDto;
      await service.reorder({ userId: user.id, ...body });
      return noContent(res);
    }),

    // Subtasks
    addSubtask: asyncHandler(async (req: Request, res: Response) => {
      const user = getUser(req);
      const body = req.body as CreateSubtaskDto;
      const subtask = await service.addSubtask({
        userId: user.id,
        taskId: req.params.id as string,
        ...body,
      });
      return created(res, subtask);
    }),

    updateSubtask: asyncHandler(async (req: Request, res: Response) => {
      const user = getUser(req);
      const body = req.body as UpdateSubtaskDto;
      const subtask = await service.updateSubtask({
        userId: user.id,
        taskId: req.params.id as string,
        subtaskId: req.params.subtaskId as string,
        ...body,
      });
      return ok(res, subtask);
    }),

    removeSubtask: asyncHandler(async (req: Request, res: Response) => {
      const user = getUser(req);
      await service.removeSubtask({
        userId: user.id,
        taskId: req.params.id as string,
        subtaskId: req.params.subtaskId as string,
      });
      return noContent(res);
    }),
  };
};
