import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import {
  CreateHabitSchema,
  HabitIdParamSchema,
  ListHabitsQuerySchema,
  LogHabitSchema,
  UpdateHabitSchema,
} from './habits.schema';
import { createHabitsController } from './habits.controller';
import { createHabitsRepository } from './habits.repository';
import { createHabitsService } from './habits.service';

export const buildHabitsRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createHabitsRepository();
  const service = createHabitsService(repo);
  const controller = createHabitsController(service);

  router.get('/', validate(ListHabitsQuerySchema, 'query'), controller.list);
  router.post('/', validate(CreateHabitSchema), controller.create);
  router.get('/:id', validate(HabitIdParamSchema, 'params'), controller.get);
  router.patch('/:id', validate(HabitIdParamSchema, 'params'), validate(UpdateHabitSchema), controller.update);
  router.delete('/:id', validate(HabitIdParamSchema, 'params'), controller.remove);

  router.post('/:id/logs', validate(HabitIdParamSchema, 'params'), validate(LogHabitSchema), controller.log);
  router.delete('/:id/logs/:date', controller.unlog);
  router.get('/:id/logs', controller.listLogs);
  router.get('/:id/streak', validate(HabitIdParamSchema, 'params'), controller.streak);

  return router;
};

export const HABITS_ROUTE = `${API_PREFIX}/${API_VERSION}/habits` as const;