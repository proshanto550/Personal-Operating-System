import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';

export const createProjectsController = (_service: unknown) => ({
  listProjects: asyncHandler(async (_req, res) => ok(res, null)),
  getProject: asyncHandler(async (_req, res) => ok(res, null)),
  createProject: asyncHandler(async (_req, res) => created(res, null)),
  updateProject: asyncHandler(async (_req, res) => ok(res, null)),
  removeProject: asyncHandler(async (_req, res) => noContent(res)),

  listColumns: asyncHandler(async (_req, res) => ok(res, null)),
  createColumn: asyncHandler(async (_req, res) => created(res, null)),
  updateColumn: asyncHandler(async (_req, res) => ok(res, null)),
  removeColumn: asyncHandler(async (_req, res) => noContent(res)),

  listTasks: asyncHandler(async (_req, res) => ok(res, null)),
  getTask: asyncHandler(async (_req, res) => ok(res, null)),
  createTask: asyncHandler(async (_req, res) => created(res, null)),
  updateTask: asyncHandler(async (_req, res) => ok(res, null)),
  removeTask: asyncHandler(async (_req, res) => noContent(res)),

  addDependency: asyncHandler(async (_req, res) => created(res, null)),
  removeDependency: asyncHandler(async (_req, res) => noContent(res)),
  listDependencies: asyncHandler(async (_req, res) => ok(res, null)),
});