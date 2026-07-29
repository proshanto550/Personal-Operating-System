import { z } from 'zod';

export const ProjectStatusSchema = z.enum(['active', 'paused', 'completed', 'archived']);
export const TaskStatusSchema = z.enum(['todo', 'in_progress', 'blocked', 'review', 'done', 'cancelled']);
export const TaskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);
export const TaskDependencyKindSchema = z.enum(['blocks', 'related']);

export const CreateProjectSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(5000).optional(),
  status: ProjectStatusSchema.default('active'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
export type CreateProjectDto = z.infer<typeof CreateProjectSchema>;

export const UpdateProjectSchema = CreateProjectSchema.partial();
export type UpdateProjectDto = z.infer<typeof UpdateProjectSchema>;

export const CreateColumnSchema = z.object({
  name: z.string().min(1).max(80),
  order: z.number().int().nonnegative().default(0),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  isDone: z.boolean().default(false),
});
export type CreateColumnDto = z.infer<typeof CreateColumnSchema>;

export const CreateTaskSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().max(20_000).optional(),
  columnId: z.string().uuid().nullable().optional(),
  parentId: z.string().uuid().nullable().optional(),
  status: TaskStatusSchema.default('todo'),
  priority: TaskPrioritySchema.default('medium'),
  order: z.number().int().nonnegative().default(0),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  estimateMinutes: z.number().int().nonnegative().optional(),
});
export type CreateTaskDto = z.infer<typeof CreateTaskSchema>;

export const UpdateTaskSchema = CreateTaskSchema.partial();
export type UpdateTaskDto = z.infer<typeof UpdateTaskSchema>;

export const AddTaskDependencySchema = z.object({
  targetTaskId: z.string().uuid(),
  kind: TaskDependencyKindSchema.default('blocks'),
});
export type AddTaskDependencyDto = z.infer<typeof AddTaskDependencySchema>;

export const ProjectIdParamSchema = z.object({ id: z.string().uuid() });
export const TaskIdParamSchema = z.object({ id: z.string().uuid() });
export const ColumnIdParamSchema = z.object({ id: z.string().uuid() });

export const ListTasksQuerySchema = z.object({
  status: TaskStatusSchema.optional(),
  priority: TaskPrioritySchema.optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(50),
});
export type ListTasksQuery = z.infer<typeof ListTasksQuerySchema>;