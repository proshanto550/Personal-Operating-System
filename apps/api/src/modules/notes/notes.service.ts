import type { NotesRepository } from './notes.repository';
import type { Note, NoteAttachment, NoteFolder, NoteTag } from './notes.types';
import type {
  CreateFolderDto,
  CreateNoteDto,
  CreateTagDto,
  ListNotesQuery,
  UpdateFolderDto,
  UpdateNoteDto,
} from './notes.schema';

export interface NotesService {
  listFolders(userId: string): Promise<NoteFolder[]>;
  createFolder(input: { userId: string } & CreateFolderDto): Promise<NoteFolder>;
  updateFolder(input: { userId: string; id: string } & UpdateFolderDto): Promise<NoteFolder>;
  removeFolder(input: { userId: string; id: string }): Promise<void>;

  listTags(userId: string): Promise<NoteTag[]>;
  createTag(input: { userId: string } & CreateTagDto): Promise<NoteTag>;
  removeTag(input: { userId: string; id: string }): Promise<void>;

  listNotes(input: { userId: string } & ListNotesQuery): Promise<{ items: Note[]; nextCursor: string | null }>;
  getNote(input: { userId: string; id: string }): Promise<Note>;
  createNote(input: { userId: string } & CreateNoteDto): Promise<Note>;
  updateNote(input: { userId: string; id: string } & UpdateNoteDto): Promise<Note>;
  removeNote(input: { userId: string; id: string }): Promise<void>;

  listAttachments(input: { userId: string; noteId: string }): Promise<NoteAttachment[]>;
  attachFile(input: { userId: string; noteId: string; storageKey: string; filename: string; mimeType: string; sizeBytes: number }): Promise<NoteAttachment>;
  removeAttachment(input: { userId: string; id: string }): Promise<void>;
}

export const createNotesService = (_repo: NotesRepository): NotesService => {
  throw new Error('notes.service not implemented');
};