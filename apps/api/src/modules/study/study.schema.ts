import { z } from 'zod';

export const StudyFocusQualitySchema = z.enum(['low', 'medium', 'high']);
export const StudySessionStatusSchema = z.enum(['in_progress', 'completed', 'cancelled']);
export const StudyResourceTypeSchema = z.enum(['link', 'book', 'video', 'pdf', 'other']);

export const CreateSubjectSchema = z.object({
  name: z.string().min(1).max(120),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  description: z.string().max(2000).optional(),
});
export type CreateSubjectDto = z.infer<typeof CreateSubjectSchema>;

export const UpdateSubjectSchema = CreateSubjectSchema.partial();
export type UpdateSubjectDto = z.infer<typeof UpdateSubjectSchema>;

export const StartSessionSchema = z.object({
  subjectId: z.string().uuid().nullable().optional(),
  startedAt: z.string().datetime().optional(),
});
export type StartSessionDto = z.infer<typeof StartSessionSchema>;

export const FinishSessionSchema = z.object({
  endedAt: z.string().datetime().optional(),
  focusQuality: StudyFocusQualitySchema.optional(),
  notes: z.string().max(5000).optional(),
});
export type FinishSessionDto = z.infer<typeof FinishSessionSchema>;

export const CreateResourceSchema = z.object({
  subjectId: z.string().uuid().nullable().optional(),
  type: StudyResourceTypeSchema,
  title: z.string().min(1).max(200),
  url: z.string().url().optional(),
  author: z.string().max(200).optional(),
  notes: z.string().max(2000).optional(),
});
export type CreateResourceDto = z.infer<typeof CreateResourceSchema>;

export const SubjectIdParamSchema = z.object({ id: z.string().uuid() });
export const SessionIdParamSchema = z.object({ id: z.string().uuid() });
export const ResourceIdParamSchema = z.object({ id: z.string().uuid() });

export const ListSessionsQuerySchema = z.object({
  subjectId: z.string().uuid().optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
export type ListSessionsQuery = z.infer<typeof ListSessionsQuerySchema>;