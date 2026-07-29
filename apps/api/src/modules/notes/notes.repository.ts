import type { Note, NoteAttachment, NoteFolder, NoteTag } from './notes.types';

export interface NotesRepository {
  // folders
  listFolders(userId: string): Promise<NoteFolder[]>;
  createFolder(input: { userId: string } & Omit<NoteFolder, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<NoteFolder>;
  updateFolder(input: { userId: string; id: string } & Partial<NoteFolder>): Promise<NoteFolder>;
  removeFolder(input: { userId: string; id: string }): Promise<void>;

  // tags
  listTags(userId: string): Promise<NoteTag[]>;
  createTag(input: { userId: string } & Omit<NoteTag, 'id' | 'userId'>): Promise<NoteTag>;
  removeTag(input: { userId: string; id: string }): Promise<void>;

  // notes
  listNotes(input: {
    userId: string;
    folderId?: string;
    tagId?: string;
    search?: string;
    cursor?: string;
    limit: number;
  }): Promise<{ items: Note[]; nextCursor: string | null }>;
  findNote(input: { userId: string; id: string }): Promise<Note | null>;
  createNote(input: { userId: string } & Omit<Note, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Note>;
  updateNote(input: { userId: string; id: string } & Partial<Note>): Promise<Note>;
  removeNote(input: { userId: string; id: string }): Promise<void>;

  setNoteTags(input: { noteId: string; tagIds: string[] }): Promise<void>;

  // attachments
  listAttachments(noteId: string): Promise<NoteAttachment[]>;
  addAttachment(input: Omit<NoteAttachment, 'id' | 'createdAt'>): Promise<NoteAttachment>;
  removeAttachment(input: { id: string; userId: string }): Promise<void>;
}

export const createNotesRepository = (): NotesRepository => {
  throw new Error('notes.repository not implemented');
};