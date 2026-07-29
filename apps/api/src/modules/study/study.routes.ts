import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import {
  CreateResourceSchema,
  CreateSubjectSchema,
  FinishSessionSchema,
  ListSessionsQuerySchema,
  ResourceIdParamSchema,
  SessionIdParamSchema,
  StartSessionSchema,
  SubjectIdParamSchema,
  UpdateSubjectSchema,
} from './study.schema';
import { createStudyController } from './study.controller';
import { createStudyRepository } from './study.repository';
import { createStudyService } from './study.service';

export const buildStudyRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createStudyRepository();
  const service = createStudyService(repo);
  const controller = createStudyController(service);

  router.get('/subjects', controller.listSubjects);
  router.post('/subjects', validate(CreateSubjectSchema), controller.createSubject);
  router.get('/subjects/:id', validate(SubjectIdParamSchema, 'params'), controller.getSubject);
  router.patch('/subjects/:id', validate(SubjectIdParamSchema, 'params'), validate(UpdateSubjectSchema), controller.updateSubject);
  router.delete('/subjects/:id', validate(SubjectIdParamSchema, 'params'), controller.archiveSubject);

  router.get('/sessions', validate(ListSessionsQuerySchema, 'query'), controller.listSessions);
  router.post('/sessions', validate(StartSessionSchema), controller.startSession);
  router.post('/sessions/:id/finish', validate(SessionIdParamSchema, 'params'), validate(FinishSessionSchema), controller.finishSession);
  router.post('/sessions/:id/cancel', validate(SessionIdParamSchema, 'params'), controller.cancelSession);

  router.get('/resources', controller.listResources);
  router.post('/resources', validate(CreateResourceSchema), controller.addResource);
  router.delete('/resources/:id', validate(ResourceIdParamSchema, 'params'), controller.removeResource);

  return router;
};

export const STUDY_ROUTE = `${API_PREFIX}/${API_VERSION}/study` as const;