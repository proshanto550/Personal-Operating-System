import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import {
  CreateMetricSchema,
  CreateMoodSchema,
  CreateSleepSchema,
  ListMetricsQuerySchema,
  MetricIdParamSchema,
} from './health.schema';
import { createHealthController } from './health.controller';
import { createHealthRepository } from './health.repository';
import { createHealthService } from './health.service';

export const buildHealthRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createHealthRepository();
  const service = createHealthService(repo);
  const controller = createHealthController(service);

  // metrics
  router.get('/metrics', validate(ListMetricsQuerySchema, 'query'), controller.listMetrics);
  router.post('/metrics', validate(CreateMetricSchema), controller.addMetric);
  router.delete('/metrics/:id', validate(MetricIdParamSchema, 'params'), controller.removeMetric);

  // sleep
  router.get('/sleep', controller.listSleep);
  router.post('/sleep', validate(CreateSleepSchema), controller.addSleep);
  router.delete('/sleep/:id', validate(MetricIdParamSchema, 'params'), controller.removeSleep);

  // mood
  router.get('/mood', controller.listMood);
  router.post('/mood', validate(CreateMoodSchema), controller.addMood);
  router.delete('/mood/:id', validate(MetricIdParamSchema, 'params'), controller.removeMood);

  return router;
};

export const HEALTH_ROUTE = `${API_PREFIX}/${API_VERSION}/health` as const;