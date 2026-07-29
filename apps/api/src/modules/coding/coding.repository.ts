import type { CodingProject, CodingSession } from './coding.types';

export interface CodingRepository {
  listProjects(userId: string): Promise<CodingProject[]>;
  findProject(input: { userId: string; id: string }): Promise<CodingProject | null>;
  createProject(input: { userId: string } & Omit<CodingProject, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<CodingProject>;
  updateProject(input: { userId: string; id: string } & Partial<CodingProject>): Promise<CodingProject>;
  removeProject(input: { userId: string; id: string }): Promise<void>;

  listSessions(input: {
    userId: string;
    projectId?: string;
    from?: string;
    to?: string;
    cursor?: string;
    limit: number;
  }): Promise<{ items: CodingSession[]; nextCursor: string | null }>;
  startSession(input: { userId: string } & Pick<CodingSession, 'projectId' | 'startedAt'>): Promise<CodingSession>;
  finishSession(input: { userId: string; id: string } & Pick<CodingSession, 'endedAt' | 'linesAdded' | 'linesRemoved' | 'filesTouched' | 'notes'>): Promise<CodingSession>;
  cancelSession(input: { userId: string; id: string }): Promise<void>;
}

export const createCodingRepository = (): CodingRepository => {
  throw new Error('coding.repository not implemented');
};