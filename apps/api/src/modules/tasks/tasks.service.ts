import { NotFoundError } from '@shared/errors';
import type { TasksRepository } from './tasks.repository';
import type {
  TaskPriority,
  TaskStatus,
  TaskSubtask,
  TaskWithRelations,
} from './tasks.types';
import type {
  CreateSubtaskDto,
  CreateTaskDto,
  ListTasksQuery,
  ReorderTasksDto,
  UpdateSubtaskDto,
  UpdateTaskDto,
} from './tasks.schema';

export interface TasksService {
  list(
    input: { userId: string } & ListTasksQuery,
  ): Promise<{ items: TaskWithRelations[]; nextCursor: string | null }>;

  get(input: { userId: string; id: string }): Promise<TaskWithRelations>;

  create(input: { userId: string } & CreateTaskDto): Promise<TaskWithRelations>;

  update(
    input: { userId: string; id: string } & UpdateTaskDto,
  ): Promise<TaskWithRelations>;

  remove(input: { userId: string; id: string }): Promise<void>;

  reorder(
    input: { userId: string } & ReorderTasksDto,
  ): Promise<void>;

  // Subtasks
  addSubtask(
    input: { userId: string; taskId: string } & CreateSubtaskDto,
  ): Promise<TaskSubtask>;

  updateSubtask(
    input: { userId: string; taskId: string; subtaskId: string } & UpdateSubtaskDto,
  ): Promise<TaskSubtask>;

  removeSubtask(input: {
    userId: string;
    taskId: string;
    subtaskId: string;
  }): Promise<void>;
}

export const createTasksService = (repo: TasksRepository): TasksService => {
  const ensureTask = async (userId: string, id: string): Promise<TaskWithRelations> => {
    const task = await repo.findById({ userId, id });
    if (!task) throw new NotFoundError('Task');
    return task;
  };

  return {
    async list(input) {
      return repo.listByUser({
        userId: input.userId,
        status: input.status as TaskStatus | undefined,
        priority: input.priority as TaskPriority | undefined,
        label: input.label,
        search: input.search,
        cursor: input.cursor,
        limit: input.limit,
      });
    },

    async get(input) {
      return ensureTask(input.userId, input.id);
    },

    async create(input) {
      return repo.create({
        userId: input.userId,
        title: input.title,
        description: input.description,
        status: input.status as TaskStatus | undefined,
        priority: input.priority as TaskPriority | undefined,
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        reminderAt: input.reminderAt ? new Date(input.reminderAt) : undefined,
        orderIndex: input.orderIndex,
        labels: input.labels,
      });
    },

    async update(input) {
      await ensureTask(input.userId, input.id);
      return repo.update({
        userId: input.userId,
        id: input.id,
        title: input.title,
        description: input.description ?? undefined,
        status: input.status as TaskStatus | undefined,
        priority: input.priority as TaskPriority | undefined,
        dueDate:
          input.dueDate === undefined
            ? undefined
            : input.dueDate === null
              ? null
              : new Date(input.dueDate),
        reminderAt:
          input.reminderAt === undefined
            ? undefined
            : input.reminderAt === null
              ? null
              : new Date(input.reminderAt),
        orderIndex: input.orderIndex,
        labels: input.labels,
      });
    },

    async remove(input) {
      await ensureTask(input.userId, input.id);
      await repo.remove({ userId: input.userId, id: input.id });
    },

    async reorder(input) {
      return repo.reorder({
        userId: input.userId,
        items: input.items.map((i) => ({
          id: i.id,
          status: i.status as TaskStatus | undefined,
          orderIndex: i.orderIndex,
        })),
      });
    },

    async addSubtask(input) {
      await ensureTask(input.userId, input.taskId);
      return repo.addSubtask({
        taskId: input.taskId,
        title: input.title,
        isCompleted: input.isCompleted,
        orderIndex: input.orderIndex,
      });
    },

    async updateSubtask(input) {
      await ensureTask(input.userId, input.taskId);
      return repo.updateSubtask({
        id: input.subtaskId,
        taskId: input.taskId,
        title: input.title,
        isCompleted: input.isCompleted,
        orderIndex: input.orderIndex,
      });
    },

    async removeSubtask(input) {
      await ensureTask(input.userId, input.taskId);
      await repo.removeSubtask({ id: input.subtaskId, taskId: input.taskId });
    },
  };
};
