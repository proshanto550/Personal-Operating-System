import { z } from 'zod';

export const InsightTypeSchema = z.enum([
  'weekly_digest',
  'goal_progress',
  'finance_summary',
  'study_summary',
  'productivity',
  'ad_hoc',
]);

export const InsightSourceSchema = z.enum([
  'goals',
  'habits',
  'study',
  'coding',
  'finance',
  'notes',
  'projects',
  'health',
  'mixed',
]);

export const GenerateInsightSchema = z.object({
  type: InsightTypeSchema,
  source: InsightSourceSchema,
  periodStart: z.string().datetime().optional(),
  periodEnd: z.string().datetime().optional(),
  prompt: z.string().max(2000).optional(),
});
export type GenerateInsightDto = z.infer<typeof GenerateInsightSchema>;

export const InsightIdParamSchema = z.object({ id: z.string().uuid() });

export const ListInsightsQuerySchema = z.object({
  type: InsightTypeSchema.optional(),
  source: InsightSourceSchema.optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListInsightsQuery = z.infer<typeof ListInsightsQuerySchema>;