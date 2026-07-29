import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import { aiRateLimiter } from '@/shared/middleware/rate-limit';
import {
  GenerateInsightSchema,
  InsightIdParamSchema,
  ListInsightsQuerySchema,
} from './insights.schema';
import { createInsightsController } from './insights.controller';
import { createInsightsRepository } from './insights.repository';
import { createInsightsService } from './insights.service';

export const buildInsightsRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createInsightsRepository();
  const service = createInsightsService(repo, async () => {
    /* enqueue to BullMQ INSIGHTS queue — wired in workers/insights.worker.ts */
  });
  const controller = createInsightsController(service);

  router.get('/', validate(ListInsightsQuerySchema, 'query'), controller.list);
  router.get('/:id', validate(InsightIdParamSchema, 'params'), controller.get);
  router.post('/generate', aiRateLimiter, validate(GenerateInsightSchema), controller.generate);
  router.delete('/:id', validate(InsightIdParamSchema, 'params'), controller.remove);

  return router;
};

export const INSIGHTS_ROUTE = `${API_PREFIX}/${API_VERSION}/insights` as const;