/**
 * Notes domain types — folders, notes, tags, attachments.
 */
export interface NoteFolder {
  id: string;
  userId: string;
  parentId: string | null;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  userId: string;
  folderId: string | null;
  title: string;
  contentMd: string;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NoteTag {
  id: string;
  userId: string;
  name: string;
  color: string | null;
}

export interface NoteAttachment {
  id: string;
  noteId: string;
  storageKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}