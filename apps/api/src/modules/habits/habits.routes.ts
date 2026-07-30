import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import {
  AnalyticsQuerySchema,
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
  const ctrl = createHabitsController(service);

  // Habits CRUD
  router.get('/', validate(ListHabitsQuerySchema, 'query'), ctrl.list);
  router.post('/', validate(CreateHabitSchema), ctrl.create);
  router.get('/:id', validate(HabitIdParamSchema, 'params'), ctrl.get);
  router.patch('/:id', validate(HabitIdParamSchema, 'params'), validate(UpdateHabitSchema), ctrl.update);
  router.delete('/:id', validate(HabitIdParamSchema, 'params'), ctrl.remove);

  // Logs
  router.post('/:id/logs', validate(HabitIdParamSchema, 'params'), validate(LogHabitSchema), ctrl.log);
  router.delete('/:id/logs/:date', validate(HabitIdParamSchema, 'params'), ctrl.unlog);
  router.get('/:id/logs', validate(HabitIdParamSchema, 'params'), ctrl.listLogs);

  // Streak & Analytics
  router.get('/:id/streak', validate(HabitIdParamSchema, 'params'), ctrl.streak);
  router.get('/:id/analytics', validate(HabitIdParamSchema, 'params'), validate(AnalyticsQuerySchema, 'query'), ctrl.analytics);

  return router;
};

export const HABITS_ROUTE = `${API_PREFIX}/${API_VERSION}/habits` as const;