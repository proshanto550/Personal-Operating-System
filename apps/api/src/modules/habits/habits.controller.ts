import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';

export const createHabitsController = (_service: unknown) => ({
  list: asyncHandler(async (_req, res) => ok(res, null)),
  get: asyncHandler(async (_req, res) => ok(res, null)),
  create: asyncHandler(async (_req, res) => created(res, null)),
  update: asyncHandler(async (_req, res) => ok(res, null)),
  remove: asyncHandler(async (_req, res) => noContent(res)),
  log: asyncHandler(async (_req, res) => created(res, null)),
  unlog: asyncHandler(async (_req, res) => noContent(res)),
  streak: asyncHandler(async (_req, res) => ok(res, null)),
  listLogs: asyncHandler(async (_req, res) => ok(res, null)),
});