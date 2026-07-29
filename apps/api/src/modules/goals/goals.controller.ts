import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';

export const createGoalsController = (_service: unknown) => ({
  list: asyncHandler(async (_req, res) => ok(res, null)),
  get: asyncHandler(async (_req, res) => ok(res, null)),
  create: asyncHandler(async (_req, res) => created(res, null)),
  update: asyncHandler(async (_req, res) => ok(res, null)),
  remove: asyncHandler(async (_req, res) => noContent(res)),
  addMilestone: asyncHandler(async (_req, res) => created(res, null)),
  updateMilestone: asyncHandler(async (_req, res) => ok(res, null)),
  removeMilestone: asyncHandler(async (_req, res) => noContent(res)),
  addKeyResult: asyncHandler(async (_req, res) => created(res, null)),
  updateKeyResult: asyncHandler(async (_req, res) => ok(res, null)),
  removeKeyResult: asyncHandler(async (_req, res) => noContent(res)),
});