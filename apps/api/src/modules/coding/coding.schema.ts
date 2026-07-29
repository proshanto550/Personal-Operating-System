import { z } from 'zod';

export const CodingProjectStatusSchema = z.enum(['active', 'paused', 'archived']);
export const CodingSessionStatusSchema = z.enum(['in_progress', 'completed']);

export const CreateCodingProjectSchema = z.object({
  name: z.string().min(1).max(120),
  repoUrl: z.string().url().optional(),
  description: z.string().max(2000).optional(),
  primaryLanguage: z.string().max(40).optional(),
  status: CodingProjectStatusSchema.default('active'),
});
export type CreateCodingProjectDto = z.infer<typeof CreateCodingProjectSchema>;

export const UpdateCodingProjectSchema = CreateCodingProjectSchema.partial();
export type UpdateCodingProjectDto = z.infer<typeof UpdateCodingProjectSchema>;

export const StartCodingSessionSchema = z.object({
  projectId: z.string().uuid().nullable().optional(),
  startedAt: z.string().datetime().optional(),
});
export type StartCodingSessionDto = z.infer<typeof StartCodingSessionSchema>;

export const FinishCodingSessionSchema = z.object({
  endedAt: z.string().datetime().optional(),
  linesAdded: z.number().int().nonnegative().default(0),
  linesRemoved: z.number().int().nonnegative().default(0),
  filesTouched: z.number().int().nonnegative().default(0),
  notes: z.string().max(5000).optional(),
});
export type FinishCodingSessionDto = z.infer<typeof FinishCodingSessionSchema>;

export const ProjectIdParamSchema = z.object({ id: z.string().uuid() });
export const SessionIdParamSchema = z.object({ id: z.string().uuid() });

export const ListCodingSessionsQuerySchema = z.object({
  projectId: z.string().uuid().optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListCodingSessionsQuery = z.infer<typeof ListCodingSessionsQuerySchema>;

export const DailySummaryQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type DailySummaryQuery = z.infer<typeof DailySummaryQuerySchema>;