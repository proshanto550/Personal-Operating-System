import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@config/constants';
import { authenticate, validate } from '@shared/middleware';
import {
  CreateSubtaskSchema,
  CreateTaskSchema,
  ListTasksQuerySchema,
  ReorderTasksSchema,
  SubtaskIdParamSchema,
  TaskIdParamSchema,
  UpdateSubtaskSchema,
  UpdateTaskSchema,
} from './tasks.schema';
import { createTasksController } from './tasks.controller';
import { createTasksRepository } from './tasks.repository';
import { createTasksService } from './tasks.service';

export const buildTasksRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createTasksRepository();
  const service = createTasksService(repo);
  const controller = createTasksController(service);

  router.get('/', validate(ListTasksQuerySchema, 'query'), controller.list);
  router.post('/', validate(CreateTaskSchema), controller.create);
  router.patch('/reorder', validate(ReorderTasksSchema), controller.reorder);

  router.get('/:id', validate(TaskIdParamSchema, 'params'), controller.get);
  router.patch(
    '/:id',
    validate(TaskIdParamSchema, 'params'),
    validate(UpdateTaskSchema),
    controller.update,
  );
  router.delete('/:id', validate(TaskIdParamSchema, 'params'), controller.remove);

  // Subtasks
  router.post(
    '/:id/subtasks',
    validate(TaskIdParamSchema, 'params'),
    validate(CreateSubtaskSchema),
    controller.addSubtask,
  );
  router.patch(
    '/:id/subtasks/:subtaskId',
    validate(SubtaskIdParamSchema, 'params'),
    validate(UpdateSubtaskSchema),
    controller.updateSubtask,
  );
  router.delete(
    '/:id/subtasks/:subtaskId',
    validate(SubtaskIdParamSchema, 'params'),
    controller.removeSubtask,
  );

  return router;
};

export const TASKS_ROUTE = `${API_PREFIX}/${API_VERSION}/tasks` as const;
