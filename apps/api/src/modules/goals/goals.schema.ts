import { z } from 'zod';

// ---------------------------------------------------------------------
// Enum schemas — mirror goals.types.ts and the Prisma enums.
// ---------------------------------------------------------------------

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

export const GoalPrioritySchema = z.enum(['low', 'medium', 'high']);

export const MilestoneStatusSchema = z.enum([
  'pending',
  'in_progress',
  'done',
  'skipped',
]);

export const KeyResultUnitSchema = z.enum([
  'percent',
  'number',
  'currency',
  'boolean',
]);

// Decimal string helper — Prisma stores values as Decimal, the API surfaces
// them as floats in JSON. Accept either a number or a string-encoded decimal
// on the wire to be lenient with clients that serialize big numbers as strings.
const decimal = z.union([z.number(), z.string()]).transform((v) =>
  typeof v === 'number' ? v : Number(v),
);

// ---------------------------------------------------------------------
// Goals
// ---------------------------------------------------------------------

export const CreateGoalSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional(),
  cadence: GoalCadenceSchema.default('one_off'),
  status: GoalStatusSchema.default('draft'),
  priority: GoalPrioritySchema.default('medium'),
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
  priority: GoalPrioritySchema.optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListGoalsQuery = z.infer<typeof ListGoalsQuerySchema>;

// ---------------------------------------------------------------------
// Milestones
// ---------------------------------------------------------------------

export const CreateMilestoneSchema = z.object({
  title: z.string().min(1).max(200),
  status: MilestoneStatusSchema.default('pending'),
  dueDate: z.string().datetime().optional(),
  orderIndex: z.number().int().min(0).max(10_000).default(0),
});
export type CreateMilestoneDto = z.infer<typeof CreateMilestoneSchema>;

export const UpdateMilestoneSchema = CreateMilestoneSchema.partial();
export type UpdateMilestoneDto = z.infer<typeof UpdateMilestoneSchema>;

export const MilestoneIdParamSchema = z.object({
  id: z.string().uuid(),
  milestoneId: z.string().uuid(),
});
export type MilestoneIdParam = z.infer<typeof MilestoneIdParamSchema>;

// ---------------------------------------------------------------------
// Key results
// ---------------------------------------------------------------------

export const CreateKeyResultSchema = z
  .object({
    title: z.string().min(1).max(200),
    unit: KeyResultUnitSchema.default('number'),
    startValue: decimal.optional(),
    targetValue: decimal,
    currentValue: decimal.optional(),
  })
  .refine((v) => v.targetValue !== v.startValue, {
    message: 'targetValue must differ from startValue',
    path: ['targetValue'],
  });
export type CreateKeyResultDto = z.infer<typeof CreateKeyResultSchema>;

export const UpdateKeyResultSchema = z
  .object({
    title: z.string().min(1).max(200).optional(),
    unit: KeyResultUnitSchema.optional(),
    startValue: decimal.optional(),
    targetValue: decimal.optional(),
    currentValue: decimal.optional(),
  })
  .refine(
    (v) =>
      v.targetValue === undefined ||
      v.startValue === undefined ||
      v.targetValue !== v.startValue,
    {
      message: 'targetValue must differ from startValue',
      path: ['targetValue'],
    },
  );
export type UpdateKeyResultDto = z.infer<typeof UpdateKeyResultSchema>;

export const KeyResultIdParamSchema = z.object({
  id: z.string().uuid(),
  keyResultId: z.string().uuid(),
});
export type KeyResultIdParam = z.infer<typeof KeyResultIdParamSchema>;

// ---------------------------------------------------------------------
// Analytics
// ---------------------------------------------------------------------

/** Range for the progress-timeline chart. Days; defaults to 30. */
export const AnalyticsQuerySchema = z.object({
  days: z.coerce.number().int().positive().max(365).default(30),
});
export type AnalyticsQuery = z.infer<typeof AnalyticsQuerySchema>;