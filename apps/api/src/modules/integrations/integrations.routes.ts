import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { authenticate } from '@/shared/middleware';
import { createIntegrationsController } from './integrations.controller';
import { createIntegrationsService } from './integrations.service';

export const buildIntegrationsRouter = (): Router => {
  const router = Router();
  const service = createIntegrationsService();
  const controller = createIntegrationsController(service);

  router.use(authenticate);
  router.get('/', controller.list);
  router.post('/:provider/connect', controller.connect);
  router.delete('/:provider', controller.disconnect);

  return router;
};

export const INTEGRATIONS_ROUTE = `${API_PREFIX}/${API_VERSION}/integrations` as const;
