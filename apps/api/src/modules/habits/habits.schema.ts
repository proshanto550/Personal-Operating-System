import { z } from 'zod';

export const HabitFrequencySchema = z.enum(['daily', 'weekly', 'custom']);
export const HabitStatusSchema = z.enum(['active', 'paused', 'archived']);

export const CreateHabitSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  frequency: HabitFrequencySchema.default('daily'),
  targetPerWeek: z.number().int().min(1).max(7).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  icon: z.string().max(40).optional(),
  reminderAt: z.string().regex(/^\d{2}:\d{2}$/).optional(), // HH:MM
  status: HabitStatusSchema.default('active'),
});
export type CreateHabitDto = z.infer<typeof CreateHabitSchema>;

export const UpdateHabitSchema = CreateHabitSchema.partial();
export type UpdateHabitDto = z.infer<typeof UpdateHabitSchema>;

export const HabitIdParamSchema = z.object({ id: z.string().uuid() });
export type HabitIdParam = z.infer<typeof HabitIdParamSchema>;

export const LogHabitSchema = z.object({
  occurredOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  count: z.number().int().min(1).max(100).default(1),
  note: z.string().max(500).optional(),
});
export type LogHabitDto = z.infer<typeof LogHabitSchema>;

export const ListHabitsQuerySchema = z.object({
  status: HabitStatusSchema.optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(50),
});
export type ListHabitsQuery = z.infer<typeof ListHabitsQuerySchema>;

export const AnalyticsQuerySchema = z.object({
  weeks: z.coerce.number().int().min(1).max(52).default(12),
});
export type AnalyticsQuery = z.infer<typeof AnalyticsQuerySchema>;