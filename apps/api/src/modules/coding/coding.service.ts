import type { CodingRepository } from './coding.repository';
import type { CodingDailySummary, CodingProject, CodingSession } from './coding.types';
import type {
  CreateCodingProjectDto,
  DailySummaryQuery,
  FinishCodingSessionDto,
  ListCodingSessionsQuery,
  StartCodingSessionDto,
  UpdateCodingProjectDto,
} from './coding.schema';

export interface CodingService {
  listProjects(userId: string): Promise<CodingProject[]>;
  createProject(input: { userId: string } & CreateCodingProjectDto): Promise<CodingProject>;
  updateProject(input: { userId: string; id: string } & UpdateCodingProjectDto): Promise<CodingProject>;
  removeProject(input: { userId: string; id: string }): Promise<void>;

  startSession(input: { userId: string } & StartCodingSessionDto): Promise<CodingSession>;
  finishSession(input: { userId: string; id: string } & FinishCodingSessionDto): Promise<CodingSession>;
  cancelSession(input: { userId: string; id: string }): Promise<void>;
  listSessions(input: { userId: string } & ListCodingSessionsQuery): Promise<{ items: CodingSession[]; nextCursor: string | null }>;
  dailySummary(input: { userId: string } & DailySummaryQuery): Promise<CodingDailySummary[]>;
}

export const createCodingService = (_repo: CodingRepository): CodingService => {
  throw new Error('coding.service not implemented');
};