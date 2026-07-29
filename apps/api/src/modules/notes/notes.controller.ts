import { asyncHandler } from '@/utils/async-handler';
import { created, noContent, ok } from '@/utils/http';

export const createNotesController = (_service: unknown) => ({
  listFolders: asyncHandler(async (_req, res) => ok(res, null)),
  createFolder: asyncHandler(async (_req, res) => created(res, null)),
  updateFolder: asyncHandler(async (_req, res) => ok(res, null)),
  removeFolder: asyncHandler(async (_req, res) => noContent(res)),

  listTags: asyncHandler(async (_req, res) => ok(res, null)),
  createTag: asyncHandler(async (_req, res) => created(res, null)),
  removeTag: asyncHandler(async (_req, res) => noContent(res)),

  listNotes: asyncHandler(async (_req, res) => ok(res, null)),
  getNote: asyncHandler(async (_req, res) => ok(res, null)),
  createNote: asyncHandler(async (_req, res) => created(res, null)),
  updateNote: asyncHandler(async (_req, res) => ok(res, null)),
  removeNote: asyncHandler(async (_req, res) => noContent(res)),

  listAttachments: asyncHandler(async (_req, res) => ok(res, null)),
  attachFile: asyncHandler(async (_req, res) => created(res, null)),
  removeAttachment: asyncHandler(async (_req, res) => noContent(res)),
});