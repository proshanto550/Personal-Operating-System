import {
  GoalCadence as PrismaGoalCadence,
  Priority as PrismaGoalPriority,
  GoalStatus as PrismaGoalStatus,
  KeyResultUnit as PrismaKeyResultUnit,
  MilestoneStatus as PrismaMilestoneStatus,
} from '@prisma/client';
import type {
  GoalCadence,
  GoalPriority,
  GoalStatus,
  KeyResultUnit,
  MilestoneStatus,
} from './goals.types';

const statusToPrismaMap: Record<GoalStatus, PrismaGoalStatus> = {
  draft: 'DRAFT',
  active: 'ACTIVE',
  paused: 'PAUSED',
  completed: 'COMPLETED',
  archived: 'ARCHIVED',
};

const statusFromPrismaMap: Record<PrismaGoalStatus, GoalStatus> = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
};

export const toPrismaGoalStatus = (value: GoalStatus): PrismaGoalStatus =>
  statusToPrismaMap[value];

export const fromPrismaGoalStatus = (value: PrismaGoalStatus): GoalStatus =>
  statusFromPrismaMap[value];

const cadenceToPrismaMap: Record<GoalCadence, PrismaGoalCadence> = {
  one_off: 'ONE_OFF',
  daily: 'DAILY',
  weekly: 'WEEKLY',
  monthly: 'MONTHLY',
  quarterly: 'QUARTERLY',
  yearly: 'YEARLY',
};

const cadenceFromPrismaMap: Record<PrismaGoalCadence, GoalCadence> = {
  ONE_OFF: 'one_off',
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  QUARTERLY: 'quarterly',
  YEARLY: 'yearly',
};

export const toPrismaGoalCadence = (value: GoalCadence): PrismaGoalCadence =>
  cadenceToPrismaMap[value];

export const fromPrismaGoalCadence = (value: PrismaGoalCadence): GoalCadence =>
  cadenceFromPrismaMap[value];

const priorityToPrismaMap: Record<GoalPriority, PrismaGoalPriority> = {
  low: 'LOW',
  medium: 'MEDIUM',
  high: 'HIGH',
};

const priorityFromPrismaMap: Record<PrismaGoalPriority, GoalPriority> = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const toPrismaGoalPriority = (value: GoalPriority): PrismaGoalPriority =>
  priorityToPrismaMap[value];

export const fromPrismaGoalPriority = (value: PrismaGoalPriority): GoalPriority =>
  priorityFromPrismaMap[value];

const milestoneStatusToPrismaMap: Record<MilestoneStatus, PrismaMilestoneStatus> = {
  pending: 'PENDING',
  in_progress: 'IN_PROGRESS',
  done: 'DONE',
  skipped: 'SKIPPED',
};

const milestoneStatusFromPrismaMap: Record<PrismaMilestoneStatus, MilestoneStatus> = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
  SKIPPED: 'skipped',
};

export const toPrismaMilestoneStatus = (value: MilestoneStatus): PrismaMilestoneStatus =>
  milestoneStatusToPrismaMap[value];

export const fromPrismaMilestoneStatus = (value: PrismaMilestoneStatus): MilestoneStatus =>
  milestoneStatusFromPrismaMap[value];

const keyResultUnitToPrismaMap: Record<KeyResultUnit, PrismaKeyResultUnit> = {
  percent: 'PERCENT',
  number: 'NUMBER',
  currency: 'CURRENCY',
  boolean: 'BOOLEAN',
};

const keyResultUnitFromPrismaMap: Record<PrismaKeyResultUnit, KeyResultUnit> = {
  PERCENT: 'percent',
  NUMBER: 'number',
  CURRENCY: 'currency',
  BOOLEAN: 'boolean',
};

export const toPrismaKeyResultUnit = (value: KeyResultUnit): PrismaKeyResultUnit =>
  keyResultUnitToPrismaMap[value];

export const fromPrismaKeyResultUnit = (value: PrismaKeyResultUnit): KeyResultUnit =>
  keyResultUnitFromPrismaMap[value];

