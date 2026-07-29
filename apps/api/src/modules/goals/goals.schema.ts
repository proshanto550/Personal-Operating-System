import { z } from 'zod';

export const GoalStatusSchema = z.enum([
  'draft',
  'active',
  'paused',
  'completed',
  'archived',
]);

export const GoalCadenceSchema = z.enum([
  'one_off',
  'daily',
  'weekly',
  'monthly',
  'quarterly',
  'yearly',
]);

export const MilestoneStatusSchema = z.enum(['pending', 'in_progress', 'done', 'skipped']);

export const KeyResultUnitSchema = z.enum(['percent', 'number', 'currency', 'boolean']);

export const CreateGoalSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional(),
  cadence: GoalCadenceSchema.default('one_off'),
  status: GoalStatusSchema.default('draft'),
  startDate: z.string().datetime().optional(),
  dueDate: z.string().datetime().optional(),
});
export type CreateGoalDto = z.infer<typeof CreateGoalSchema>;

export const UpdateGoalSchema = CreateGoalSchema.partial();
export type UpdateGoalDto = z.infer<typeof UpdateGoalSchema>;

export const GoalIdParamSchema = z.object({
  id: z.string().uuid(),
});
export type GoalIdParam = z.infer<typeof GoalIdParamSchema>;

export const ListGoalsQuerySchema = z.object({
  status: GoalStatusSchema.optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListGoalsQuery = z.infer<typeof ListGoalsQuerySchema>;