import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import {
  AddTaskDependencySchema,
  ColumnIdParamSchema,
  CreateColumnSchema,
  CreateProjectSchema,
  CreateTaskSchema,
  ListTasksQuerySchema,
  ProjectIdParamSchema,
  TaskIdParamSchema,
  UpdateProjectSchema,
  UpdateTaskSchema,
} from './projects.schema';
import { createProjectsController } from './projects.controller';
import { createProjectsRepository } from './projects.repository';
import { createProjectsService } from './projects.service';

export const buildProjectsRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createProjectsRepository();
  const service = createProjectsService(repo);
  const controller = createProjectsController(service);

  router.get('/projects', controller.listProjects);
  router.post('/projects', validate(CreateProjectSchema), controller.createProject);
  router.get('/projects/:id', validate(ProjectIdParamSchema, 'params'), controller.getProject);
  router.patch('/projects/:id', validate(ProjectIdParamSchema, 'params'), validate(UpdateProjectSchema), controller.updateProject);
  router.delete('/projects/:id', validate(ProjectIdParamSchema, 'params'), controller.removeProject);

  router.get('/projects/:projectId/columns', validate(ProjectIdParamSchema, 'params'), controller.listColumns);
  router.post('/projects/:projectId/columns', validate(ProjectIdParamSchema, 'params'), validate(CreateColumnSchema), controller.createColumn);
  router.patch('/columns/:id', validate(ColumnIdParamSchema, 'params'), controller.updateColumn);
  router.delete('/columns/:id', validate(ColumnIdParamSchema, 'params'), controller.removeColumn);

  router.get('/projects/:projectId/tasks', validate(ProjectIdParamSchema, 'params'), validate(ListTasksQuerySchema, 'query'), controller.listTasks);
  router.post('/projects/:projectId/tasks', validate(ProjectIdParamSchema, 'params'), validate(CreateTaskSchema), controller.createTask);
  router.get('/tasks/:id', validate(TaskIdParamSchema, 'params'), controller.getTask);
  router.patch('/tasks/:id', validate(TaskIdParamSchema, 'params'), validate(UpdateTaskSchema), controller.updateTask);
  router.delete('/tasks/:id', validate(TaskIdParamSchema, 'params'), controller.removeTask);

  router.post('/tasks/:id/dependencies', validate(TaskIdParamSchema, 'params'), validate(AddTaskDependencySchema), controller.addDependency);
  router.delete('/tasks/:id/dependencies/:dependencyId', controller.removeDependency);
  router.get('/tasks/:id/dependencies', validate(TaskIdParamSchema, 'params'), controller.listDependencies);

  return router;
};

export const PROJECTS_ROUTE = `${API_PREFIX}/${API_VERSION}/projects` as const;