import { asyncHandler } from '@/utils/async-handler';
import { accepted, noContent, ok } from '@/utils/http';

export const createInsightsController = (_service: unknown) => ({
  list: asyncHandler(async (_req, res) => ok(res, null)),
  get: asyncHandler(async (_req, res) => ok(res, null)),
  generate: asyncHandler(async (_req, res) => accepted(res, null)),
  remove: asyncHandler(async (_req, res) => noContent(res)),
});