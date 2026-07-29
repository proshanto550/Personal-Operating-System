import type { HealthRepository } from './health.repository';
import type { HealthMetric, MoodLog, SleepLog } from './health.types';
import type {
  CreateMetricDto,
  CreateMoodDto,
  CreateSleepDto,
  ListMetricsQuery,
} from './health.schema';

export interface HealthService {
  listMetrics(input: { userId: string } & ListMetricsQuery): Promise<{ items: HealthMetric[]; nextCursor: string | null }>;
  addMetric(input: { userId: string } & CreateMetricDto): Promise<HealthMetric>;
  removeMetric(input: { userId: string; id: string }): Promise<void>;

  listSleep(userId: string): Promise<SleepLog[]>;
  addSleep(input: { userId: string } & CreateSleepDto): Promise<SleepLog>;
  removeSleep(input: { userId: string; id: string }): Promise<void>;

  listMood(userId: string): Promise<MoodLog[]>;
  addMood(input: { userId: string } & CreateMoodDto): Promise<MoodLog>;
  removeMood(input: { userId: string; id: string }): Promise<void>;
}

export const createHealthService = (_repo: HealthRepository): HealthService => {
  throw new Error('health.service not implemented');
};