import { z } from 'zod';

export const CreateFolderSchema = z.object({
  name: z.string().min(1).max(120),
  parentId: z.string().uuid().nullable().optional(),
});
export type CreateFolderDto = z.infer<typeof CreateFolderSchema>;

export const UpdateFolderSchema = CreateFolderSchema.partial();
export type UpdateFolderDto = z.infer<typeof UpdateFolderSchema>;

export const CreateNoteSchema = z.object({
  title: z.string().min(1).max(300),
  contentMd: z.string().max(500_000).default(''),
  folderId: z.string().uuid().nullable().optional(),
  isPinned: z.boolean().default(false),
  tagIds: z.array(z.string().uuid()).default([]),
});
export type CreateNoteDto = z.infer<typeof CreateNoteSchema>;

export const UpdateNoteSchema = CreateNoteSchema.partial();
export type UpdateNoteDto = z.infer<typeof UpdateNoteSchema>;

export const CreateTagSchema = z.object({
  name: z.string().min(1).max(40),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});
export type CreateTagDto = z.infer<typeof CreateTagSchema>;

export const FolderIdParamSchema = z.object({ id: z.string().uuid() });
export const NoteIdParamSchema = z.object({ id: z.string().uuid() });
export const TagIdParamSchema = z.object({ id: z.string().uuid() });

export const ListNotesQuerySchema = z.object({
  folderId: z.string().uuid().optional(),
  tagId: z.string().uuid().optional(),
  search: z.string().max(200).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListNotesQuery = z.infer<typeof ListNotesQuerySchema>;