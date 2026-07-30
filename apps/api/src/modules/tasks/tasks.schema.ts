import { z } from 'zod';

export const TaskStatusSchema = z.enum([
  'backlog',
  'todo',
  'in_progress',
  'in_review',
  'done',
  'cancelled',
]);

export const TaskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);

export const CreateTaskSchema = z.object({
  title: z.string().min(1).max(200).trim(),
  description: z.string().max(5000).optional(),
  status: TaskStatusSchema.default('todo'),
  priority: TaskPrioritySchema.default('medium'),
  dueDate: z.string().datetime().optional(),
  reminderAt: z.string().datetime().optional(),
  orderIndex: z.number().int().min(0).optional(),
  labels: z.array(z.string().min(1).max(50)).default([]),
});
export type CreateTaskDto = z.infer<typeof CreateTaskSchema>;

export const UpdateTaskSchema = CreateTaskSchema.partial();
export type UpdateTaskDto = z.infer<typeof UpdateTaskSchema>;

export const TaskIdParamSchema = z.object({
  id: z.string().uuid(),
});
export type TaskIdParam = z.infer<typeof TaskIdParamSchema>;

export const ListTasksQuerySchema = z.object({
  status: TaskStatusSchema.optional(),
  priority: TaskPrioritySchema.optional(),
  label: z.string().optional(),
  search: z.string().optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(50),
});
export type ListTasksQuery = z.infer<typeof ListTasksQuerySchema>;

export const ReorderTasksSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().uuid(),
      status: TaskStatusSchema.optional(),
      orderIndex: z.number().int().min(0),
    }),
  ),
});
export type ReorderTasksDto = z.infer<typeof ReorderTasksSchema>;

export const CreateSubtaskSchema = z.object({
  title: z.string().min(1).max(200).trim(),
  isCompleted: z.boolean().default(false),
  orderIndex: z.number().int().min(0).default(0),
});
export type CreateSubtaskDto = z.infer<typeof CreateSubtaskSchema>;

export const UpdateSubtaskSchema = CreateSubtaskSchema.partial();
export type UpdateSubtaskDto = z.infer<typeof UpdateSubtaskSchema>;

export const SubtaskIdParamSchema = z.object({
  id: z.string().uuid(),
  subtaskId: z.string().uuid(),
});
export type SubtaskIdParam = z.infer<typeof SubtaskIdParamSchema>;
