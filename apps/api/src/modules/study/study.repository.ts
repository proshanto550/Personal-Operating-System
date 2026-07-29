import type { StudyResource, StudySession, StudySubject } from './study.types';

export interface StudyRepository {
  // subjects
  listSubjects(userId: string): Promise<StudySubject[]>;
  findSubject(input: { userId: string; id: string }): Promise<StudySubject | null>;
  createSubject(input: { userId: string } & Omit<StudySubject, 'id' | 'userId' | 'archivedAt' | 'createdAt' | 'updatedAt'>): Promise<StudySubject>;
  updateSubject(input: { userId: string; id: string } & Partial<StudySubject>): Promise<StudySubject>;
  archiveSubject(input: { userId: string; id: string }): Promise<void>;

  // sessions
  listSessions(input: { userId: string; subjectId?: string; cursor?: string; limit: number }): Promise<{ items: StudySession[]; nextCursor: string | null }>;
  findSession(input: { userId: string; id: string }): Promise<StudySession | null>;
  startSession(input: { userId: string } & Pick<StudySession, 'subjectId' | 'startedAt'>): Promise<StudySession>;
  finishSession(input: { userId: string; id: string } & Pick<StudySession, 'endedAt' | 'focusQuality' | 'notes'>): Promise<StudySession>;
  cancelSession(input: { userId: string; id: string }): Promise<void>;

  // resources
  listResources(input: { userId: string; subjectId?: string }): Promise<StudyResource[]>;
  addResource(input: { userId: string } & Omit<StudyResource, 'id' | 'userId' | 'createdAt'>): Promise<StudyResource>;
  removeResource(input: { userId: string; id: string }): Promise<void>;
}

export const createStudyRepository = (): StudyRepository => {
  throw new Error('study.repository not implemented');
};