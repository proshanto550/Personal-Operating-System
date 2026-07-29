import type { HealthMetric, MoodLog, SleepLog } from './health.types';

export interface HealthRepository {
  listMetrics(input: {
    userId: string;
    type?: HealthMetric['type'];
    from?: string;
    to?: string;
    cursor?: string;
    limit: number;
  }): Promise<{ items: HealthMetric[]; nextCursor: string | null }>;
  addMetric(input: { userId: string } & Omit<HealthMetric, 'id' | 'userId' | 'createdAt'>): Promise<HealthMetric>;
  removeMetric(input: { userId: string; id: string }): Promise<void>;

  listSleep(userId: string): Promise<SleepLog[]>;
  addSleep(input: { userId: string } & Omit<SleepLog, 'id' | 'userId' | 'durationMinutes' | 'createdAt'>): Promise<SleepLog>;
  removeSleep(input: { userId: string; id: string }): Promise<void>;

  listMood(userId: string): Promise<MoodLog[]>;
  addMood(input: { userId: string } & Omit<MoodLog, 'id' | 'userId' | 'createdAt'>): Promise<MoodLog>;
  removeMood(input: { userId: string; id: string }): Promise<void>;
}

export const createHealthRepository = (): HealthRepository => {
  throw new Error('health.repository not implemented');
};