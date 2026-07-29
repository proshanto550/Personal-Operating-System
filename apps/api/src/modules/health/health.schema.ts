import { z } from 'zod';

export const MetricTypeSchema = z.enum([
  'weight_kg',
  'resting_heart_rate',
  'steps',
  'water_ml',
  'calories_in',
  'calories_out',
  'custom',
]);

export const SleepQualitySchema = z.enum(['poor', 'fair', 'good', 'excellent']);
export const MoodScoreSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);

export const CreateMetricSchema = z.object({
  type: MetricTypeSchema,
  value: z.number().finite(),
  unit: z.string().min(1).max(20),
  recordedAt: z.string().datetime(),
  notes: z.string().max(2000).optional(),
});
export type CreateMetricDto = z.infer<typeof CreateMetricSchema>;

export const CreateSleepSchema = z.object({
  sleptAt: z.string().datetime(),
  wokeAt: z.string().datetime(),
  quality: SleepQualitySchema,
  notes: z.string().max(2000).optional(),
});
export type CreateSleepDto = z.infer<typeof CreateSleepSchema>;

export const CreateMoodSchema = z.object({
  recordedAt: z.string().datetime().optional(),
  score: MoodScoreSchema,
  tags: z.array(z.string().max(40)).max(10).default([]),
  notes: z.string().max(2000).optional(),
});
export type CreateMoodDto = z.infer<typeof CreateMoodSchema>;

export const MetricIdParamSchema = z.object({ id: z.string().uuid() });

export const ListMetricsQuerySchema = z.object({
  type: MetricTypeSchema.optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(200).default(50),
});
export type ListMetricsQuery = z.infer<typeof ListMetricsQuerySchema>;