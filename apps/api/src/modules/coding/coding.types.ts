/**
 * Coding domain types — repos, sessions, daily aggregates.
 */
export type CodingProjectStatus = 'active' | 'paused' | 'archived';

export interface CodingProject {
  id: string;
  userId: string;
  name: string;
  repoUrl: string | null;
  description: string | null;
  primaryLanguage: string | null;
  status: CodingProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export type CodingSessionStatus = 'in_progress' | 'completed';

export interface CodingSession {
  id: string;
  userId: string;
  projectId: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number | null;
  linesAdded: number;
  linesRemoved: number;
  filesTouched: number;
  notes: string | null;
  status: CodingSessionStatus;
  createdAt: string;
}

export interface CodingDailySummary {
  userId: string;
  date: string; // ISO date
  totalSeconds: number;
  commits: number;
  linesAdded: number;
  linesRemoved: number;
  languages: { language: string; seconds: number }[];
}