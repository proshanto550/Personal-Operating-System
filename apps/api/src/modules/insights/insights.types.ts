/**
 * Insights domain types — AI-generated reports.
 */
export type InsightType =
  | 'weekly_digest'
  | 'goal_progress'
  | 'finance_summary'
  | 'study_summary'
  | 'productivity'
  | 'ad_hoc';

export type InsightStatus = 'queued' | 'running' | 'completed' | 'failed';

export type InsightSource = 'goals' | 'habits' | 'study' | 'coding' | 'finance' | 'notes' | 'projects' | 'health' | 'mixed';

export interface Insight {
  id: string;
  userId: string;
  type: InsightType;
  source: InsightSource;
  title: string;
  contentMd: string;
  promptTokens: number | null;
  completionTokens: number | null;
  model: string | null;
  status: InsightStatus;
  errorMessage: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateInsightInput {
  type: InsightType;
  source: InsightSource;
  periodStart?: string;
  periodEnd?: string;
  prompt?: string;
}