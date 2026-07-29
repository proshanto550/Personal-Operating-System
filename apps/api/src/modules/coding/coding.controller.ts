import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';

export const createCodingController = (_service: unknown) => ({
  listProjects: asyncHandler(async (_req, res) => ok(res, null)),
  createProject: asyncHandler(async (_req, res) => created(res, null)),
  updateProject: asyncHandler(async (_req, res) => ok(res, null)),
  removeProject: asyncHandler(async (_req, res) => noContent(res)),
  startSession: asyncHandler(async (_req, res) => created(res, null)),
  finishSession: asyncHandler(async (_req, res) => ok(res, null)),
  cancelSession: asyncHandler(async (_req, res) => noContent(res)),
  listSessions: asyncHandler(async (_req, res) => ok(res, null)),
  dailySummary: asyncHandler(async (_req, res) => ok(res, null)),
});