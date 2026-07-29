import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';

export const createStudyController = (_service: unknown) => ({
  listSubjects: asyncHandler(async (_req, res) => ok(res, null)),
  getSubject: asyncHandler(async (_req, res) => ok(res, null)),
  createSubject: asyncHandler(async (_req, res) => created(res, null)),
  updateSubject: asyncHandler(async (_req, res) => ok(res, null)),
  archiveSubject: asyncHandler(async (_req, res) => noContent(res)),

  startSession: asyncHandler(async (_req, res) => created(res, null)),
  finishSession: asyncHandler(async (_req, res) => ok(res, null)),
  cancelSession: asyncHandler(async (_req, res) => noContent(res)),
  listSessions: asyncHandler(async (_req, res) => ok(res, null)),

  addResource: asyncHandler(async (_req, res) => created(res, null)),
  listResources: asyncHandler(async (_req, res) => ok(res, null)),
  removeResource: asyncHandler(async (_req, res) => noContent(res)),
});