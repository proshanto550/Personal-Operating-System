import {
  TaskPriority as PrismaTaskPriority,
  TaskStatus as PrismaTaskStatus,
} from '@prisma/client';
import type { TaskPriority, TaskStatus } from './tasks.types';

const statusToPrismaMap: Record<TaskStatus, PrismaTaskStatus> = {
  backlog: 'BACKLOG',
  todo: 'TODO',
  in_progress: 'IN_PROGRESS',
  in_review: 'IN_REVIEW',
  done: 'DONE',
  cancelled: 'CANCELLED',
};

const statusFromPrismaMap: Record<PrismaTaskStatus, TaskStatus> = {
  BACKLOG: 'backlog',
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  IN_REVIEW: 'in_review',
  DONE: 'done',
  CANCELLED: 'cancelled',
};

export const toPrismaTaskStatus = (value: TaskStatus): PrismaTaskStatus =>
  statusToPrismaMap[value];

export const fromPrismaTaskStatus = (value: PrismaTaskStatus): TaskStatus =>
  statusFromPrismaMap[value];

const priorityToPrismaMap: Record<TaskPriority, PrismaTaskPriority> = {
  low: 'LOW',
  medium: 'MEDIUM',
  high: 'HIGH',
  urgent: 'URGENT',
};

const priorityFromPrismaMap: Record<PrismaTaskPriority, TaskPriority> = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const toPrismaTaskPriority = (value: TaskPriority): PrismaTaskPriority =>
  priorityToPrismaMap[value];

export const fromPrismaTaskPriority = (value: PrismaTaskPriority): TaskPriority =>
  priorityFromPrismaMap[value];
