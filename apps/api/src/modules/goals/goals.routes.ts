import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { authenticate, validate } from '@/shared/middleware';
import {
  AnalyticsQuerySchema,
  CreateGoalSchema,
  CreateKeyResultSchema,
  CreateMilestoneSchema,
  GoalIdParamSchema,
  KeyResultIdParamSchema,
  ListGoalsQuerySchema,
  MilestoneIdParamSchema,
  UpdateGoalSchema,
  UpdateKeyResultSchema,
  UpdateMilestoneSchema,
} from './goals.schema';
import { createGoalsController } from './goals.controller';
import { createGoalsRepository } from './goals.repository';
import { createGoalsService } from './goals.service';

/**
 * Goals routes — mounted at /api/v1/goals
 *
 * All endpoints require Bearer JWT (`authenticate` is mounted globally).
 *
 * Goals
 *   GET    /                          list (cursor paginated, ?status=, ?priority=)
 *   POST   /                          create
 *   GET    /:id                       single goal
 *   GET    /:id/full                  goal + milestones + KRs
 *   PATCH  /:id                       partial update
 *   DELETE /:id                       soft/archive delete
 *
 * Milestones
 *   POST   /:id/milestones            add
 *   PATCH  /:id/milestones/:mid       update
 *   DELETE /:id/milestones/:mid       remove
 *
 * Key Results
 *   POST   /:id/key-results           add
 *   PATCH  /:id/key-results/:krid     update
 *   DELETE /:id/key-results/:krid     remove
 *
 * Analytics
 *   GET    /analytics/summary         cross-goal rollups
 *   GET    /analytics/progress?days=  timeline (default 30 days)
 */
export const buildGoalsRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createGoalsRepository();
  const service = createGoalsService(repo);
  const controller = createGoalsController(service);

  // -------- analytics (declared before /:id so Express matches the literal) --------
  router.get('/analytics/summary', controller.summary);
  router.get(
    '/analytics/progress',
    validate(AnalyticsQuerySchema, 'query'),
    controller.progressTimeline,
  );

  // -------- goals --------
  router.get('/', validate(ListGoalsQuerySchema, 'query'), controller.list);
  router.post('/', validate(CreateGoalSchema), controller.create);
  router.get('/:id/full', validate(GoalIdParamSchema, 'params'), controller.getWithRelations);
  router.get('/:id', validate(GoalIdParamSchema, 'params'), controller.get);
  router.patch(
    '/:id',
    validate(GoalIdParamSchema, 'params'),
    validate(UpdateGoalSchema),
    controller.update,
  );
  router.delete('/:id', validate(GoalIdParamSchema, 'params'), controller.remove);

  // -------- milestones --------
  router.post(
    '/:id/milestones',
    validate(GoalIdParamSchema, 'params'),
    validate(CreateMilestoneSchema),
    controller.addMilestone,
  );
  router.patch(
    '/:id/milestones/:milestoneId',
    validate(MilestoneIdParamSchema, 'params'),
    validate(UpdateMilestoneSchema),
    controller.updateMilestone,
  );
  router.delete(
    '/:id/milestones/:milestoneId',
    validate(MilestoneIdParamSchema, 'params'),
    controller.removeMilestone,
  );

  // -------- key results --------
  router.post(
    '/:id/key-results',
    validate(GoalIdParamSchema, 'params'),
    validate(CreateKeyResultSchema),
    controller.addKeyResult,
  );
  router.patch(
    '/:id/key-results/:keyResultId',
    validate(KeyResultIdParamSchema, 'params'),
    validate(UpdateKeyResultSchema),
    controller.updateKeyResult,
  );
  router.delete(
    '/:id/key-results/:keyResultId',
    validate(KeyResultIdParamSchema, 'params'),
    controller.removeKeyResult,
  );

  return router;
};

export const GOALS_ROUTE = `${API_PREFIX}/${API_VERSION}/goals` as const;