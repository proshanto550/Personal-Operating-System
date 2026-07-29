import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import {
  CreateCodingProjectSchema,
  DailySummaryQuerySchema,
  FinishCodingSessionSchema,
  ListCodingSessionsQuerySchema,
  ProjectIdParamSchema,
  SessionIdParamSchema,
  StartCodingSessionSchema,
  UpdateCodingProjectSchema,
} from './coding.schema';
import { createCodingController } from './coding.controller';
import { createCodingRepository } from './coding.repository';
import { createCodingService } from './coding.service';

export const buildCodingRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createCodingRepository();
  const service = createCodingService(repo);
  const controller = createCodingController(service);

  router.get('/projects', controller.listProjects);
  router.post('/projects', validate(CreateCodingProjectSchema), controller.createProject);
  router.patch('/projects/:id', validate(ProjectIdParamSchema, 'params'), validate(UpdateCodingProjectSchema), controller.updateProject);
  router.delete('/projects/:id', validate(ProjectIdParamSchema, 'params'), controller.removeProject);

  router.get('/sessions', validate(ListCodingSessionsQuerySchema, 'query'), controller.listSessions);
  router.post('/sessions', validate(StartCodingSessionSchema), controller.startSession);
  router.post('/sessions/:id/finish', validate(SessionIdParamSchema, 'params'), validate(FinishCodingSessionSchema), controller.finishSession);
  router.post('/sessions/:id/cancel', validate(SessionIdParamSchema, 'params'), controller.cancelSession);

  router.get('/summary/daily', validate(DailySummaryQuerySchema, 'query'), controller.dailySummary);

  return router;
};

export const CODING_ROUTE = `${API_PREFIX}/${API_VERSION}/coding` as const;