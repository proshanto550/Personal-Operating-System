import type { StudyRepository } from './study.repository';
import type { StudyResource, StudySession, StudySubject } from './study.types';
import type {
  CreateResourceDto,
  CreateSubjectDto,
  FinishSessionDto,
  ListSessionsQuery,
  StartSessionDto,
  UpdateSubjectDto,
} from './study.schema';

export interface StudyService {
  listSubjects(userId: string): Promise<StudySubject[]>;
  getSubject(input: { userId: string; id: string }): Promise<StudySubject>;
  createSubject(input: { userId: string } & CreateSubjectDto): Promise<StudySubject>;
  updateSubject(input: { userId: string; id: string } & UpdateSubjectDto): Promise<StudySubject>;
  archiveSubject(input: { userId: string; id: string }): Promise<void>;

  startSession(input: { userId: string } & StartSessionDto): Promise<StudySession>;
  finishSession(input: { userId: string; id: string } & FinishSessionDto): Promise<StudySession>;
  cancelSession(input: { userId: string; id: string }): Promise<void>;
  listSessions(input: { userId: string } & ListSessionsQuery): Promise<{ items: StudySession[]; nextCursor: string | null }>;

  addResource(input: { userId: string } & CreateResourceDto): Promise<StudyResource>;
  listResources(input: { userId: string; subjectId?: string }): Promise<StudyResource[]>;
  removeResource(input: { userId: string; id: string }): Promise<void>;
}

export const createStudyService = (_repo: StudyRepository): StudyService => {
  throw new Error('study.service not implemented');
};