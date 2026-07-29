/**
 * Health domain types — metrics, sleep, mood, weight.
 */
export type MetricType =
  | 'weight_kg'
  | 'resting_heart_rate'
  | 'steps'
  | 'water_ml'
  | 'calories_in'
  | 'calories_out'
  | 'custom';

export type SleepQuality = 'poor' | 'fair' | 'good' | 'excellent';
export type MoodScore = 1 | 2 | 3 | 4 | 5;

export interface HealthMetric {
  id: string;
  userId: string;
  type: MetricType;
  value: number;
  unit: string;
  recordedAt: string;
  notes: string | null;
  createdAt: string;
}

export interface SleepLog {
  id: string;
  userId: string;
  sleptAt: string;
  wokeAt: string;
  durationMinutes: number;
  quality: SleepQuality;
  notes: string | null;
  createdAt: string;
}

export interface MoodLog {
  id: string;
  userId: string;
  recordedAt: string;
  score: MoodScore;
  tags: string[];
  notes: string | null;
  createdAt: string;
}