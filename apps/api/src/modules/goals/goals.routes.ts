import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import {
  CreateGoalSchema,
  GoalIdParamSchema,
  ListGoalsQuerySchema,
  UpdateGoalSchema,
} from './goals.schema';
import { createGoalsController } from './goals.controller';
import { createGoalsRepository } from './goals.repository';
import { createGoalsService } from './goals.service';

export const buildGoalsRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createGoalsRepository();
  const service = createGoalsService(repo);
  const controller = createGoalsController(service);

  router.get('/', validate(ListGoalsQuerySchema, 'query'), controller.list);
  router.post('/', validate(CreateGoalSchema), controller.create);
  router.get('/:id', validate(GoalIdParamSchema, 'params'), controller.get);
  router.patch('/:id', validate(GoalIdParamSchema, 'params'), validate(UpdateGoalSchema), controller.update);
  router.delete('/:id', validate(GoalIdParamSchema, 'params'), controller.remove);

  // Milestones & key results sub-resources
  router.post('/:id/milestones', controller.addMilestone);
  router.patch('/:id/milestones/:milestoneId', controller.updateMilestone);
  router.delete('/:id/milestones/:milestoneId', controller.removeMilestone);
  router.post('/:id/key-results', controller.addKeyResult);
  router.patch('/:id/key-results/:keyResultId', controller.updateKeyResult);
  router.delete('/:id/key-results/:keyResultId', controller.removeKeyResult);

  return router;
};

export const GOALS_ROUTE = `${API_PREFIX}/${API_VERSION}/goals` as const;