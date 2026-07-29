import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';

export const createHealthController = (_service: unknown) => ({
  listMetrics: asyncHandler(async (_req, res) => ok(res, null)),
  addMetric: asyncHandler(async (_req, res) => created(res, null)),
  removeMetric: asyncHandler(async (_req, res) => noContent(res)),

  listSleep: asyncHandler(async (_req, res) => ok(res, null)),
  addSleep: asyncHandler(async (_req, res) => created(res, null)),
  removeSleep: asyncHandler(async (_req, res) => noContent(res)),

  listMood: asyncHandler(async (_req, res) => ok(res, null)),
  addMood: asyncHandler(async (_req, res) => created(res, null)),
  removeMood: asyncHandler(async (_req, res) => noContent(res)),
});