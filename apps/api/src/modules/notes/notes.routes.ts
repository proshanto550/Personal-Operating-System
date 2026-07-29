import { Router } from 'express';
import { API_PREFIX, API_VERSION } from '@/config/constants';
import { validate } from '@/shared/middleware';
import { authenticate } from '@/shared/middleware/authenticate';
import {
  CreateFolderSchema,
  CreateNoteSchema,
  CreateTagSchema,
  FolderIdParamSchema,
  ListNotesQuerySchema,
  NoteIdParamSchema,
  TagIdParamSchema,
  UpdateFolderSchema,
  UpdateNoteSchema,
} from './notes.schema';
import { createNotesController } from './notes.controller';
import { createNotesRepository } from './notes.repository';
import { createNotesService } from './notes.service';

export const buildNotesRouter = (): Router => {
  const router = Router();
  router.use(authenticate);

  const repo = createNotesRepository();
  const service = createNotesService(repo);
  const controller = createNotesController(service);

  // folders
  router.get('/folders', controller.listFolders);
  router.post('/folders', validate(CreateFolderSchema), controller.createFolder);
  router.patch('/folders/:id', validate(FolderIdParamSchema, 'params'), validate(UpdateFolderSchema), controller.updateFolder);
  router.delete('/folders/:id', validate(FolderIdParamSchema, 'params'), controller.removeFolder);

  // tags
  router.get('/tags', controller.listTags);
  router.post('/tags', validate(CreateTagSchema), controller.createTag);
  router.delete('/tags/:id', validate(TagIdParamSchema, 'params'), controller.removeTag);

  // notes
  router.get('/notes', validate(ListNotesQuerySchema, 'query'), controller.listNotes);
  router.post('/notes', validate(CreateNoteSchema), controller.createNote);
  router.get('/notes/:id', validate(NoteIdParamSchema, 'params'), controller.getNote);
  router.patch('/notes/:id', validate(NoteIdParamSchema, 'params'), validate(UpdateNoteSchema), controller.updateNote);
  router.delete('/notes/:id', validate(NoteIdParamSchema, 'params'), controller.removeNote);

  // attachments
  router.get('/notes/:id/attachments', validate(NoteIdParamSchema, 'params'), controller.listAttachments);
  router.post('/notes/:id/attachments', validate(NoteIdParamSchema, 'params'), controller.attachFile);
  router.delete('/notes/:id/attachments/:attachmentId', controller.removeAttachment);

  return router;
};

export const NOTES_ROUTE = `${API_PREFIX}/${API_VERSION}/notes` as const;