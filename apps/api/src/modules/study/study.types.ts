/**
 * Study domain types — subjects, sessions, resources.
 */
export interface StudySubject {
  id: string;
  userId: string;
  name: string;
  color: string | null;
  description: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type StudySessionStatus = 'in_progress' | 'completed' | 'cancelled';
export type StudyFocusQuality = 'low' | 'medium' | 'high';

export interface StudySession {
  id: string;
  userId: string;
  subjectId: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number | null;
  focusQuality: StudyFocusQuality | null;
  notes: string | null;
  status: StudySessionStatus;
  createdAt: string;
}

export type StudyResourceType = 'link' | 'book' | 'video' | 'pdf' | 'other';

export interface StudyResource {
  id: string;
  userId: string;
  subjectId: string | null;
  type: StudyResourceType;
  title: string;
  url: string | null;
  author: string | null;
  notes: string | null;
  createdAt: string;
}