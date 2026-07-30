import {
  type Task as PrismaTask,
  type TaskSubtask as PrismaTaskSubtask,
  type PrismaClient,
  Prisma,
} from '@prisma/client';
import { prisma } from '@shared/db';
import {
  fromPrismaTaskPriority,
  fromPrismaTaskStatus,
  toPrismaTaskPriority,
  toPrismaTaskStatus,
} from './tasks.enum-map';
import type {
  TaskPriority,
  TaskStatus,
  TaskSubtask,
  TaskWithRelations,
} from './tasks.types';

export interface TasksRepository {
  listByUser(input: {
    userId: string;
    cursor?: string;
    limit: number;
    status?: TaskStatus;
    priority?: TaskPriority;
    label?: string;
    search?: string;
  }): Promise<{ items: TaskWithRelations[]; nextCursor: string | null }>;

  findById(input: { userId: string; id: string }): Promise<TaskWithRelations | null>;

  create(input: {
    userId: string;
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: Date;
    reminderAt?: Date;
    orderIndex?: number;
    labels?: string[];
  }): Promise<TaskWithRelations>;

  update(
    input: { userId: string; id: string } & Partial<{
      title: string;
      description: string | null;
      status: TaskStatus;
      priority: TaskPriority;
      dueDate: Date | null;
      reminderAt: Date | null;
      orderIndex: number;
      labels: string[];
    }>,
  ): Promise<TaskWithRelations>;

  remove(input: { userId: string; id: string }): Promise<void>;

  reorder(
    input: {
      userId: string;
      items: Array<{ id: string; status?: TaskStatus; orderIndex: number }>;
    },
  ): Promise<void>;

  // Subtasks
  addSubtask(input: {
    taskId: string;
    title: string;
    isCompleted?: boolean;
    orderIndex?: number;
  }): Promise<TaskSubtask>;

  updateSubtask(input: {
    id: string;
    taskId: string;
    title?: string;
    isCompleted?: boolean;
    orderIndex?: number;
  }): Promise<TaskSubtask>;

  removeSubtask(input: { id: string; taskId: string }): Promise<void>;
}

const toTask = (
  t: PrismaTask & { subtasks?: PrismaTaskSubtask[] },
): TaskWithRelations => ({
  id: t.id,
  userId: t.userId,
  title: t.title,
  description: t.description,
  status: fromPrismaTaskStatus(t.status),
  priority: fromPrismaTaskPriority(t.priority),
  dueDate: t.dueDate ? t.dueDate.toISOString() : null,
  reminderAt: t.reminderAt ? t.reminderAt.toISOString() : null,
  orderIndex: t.orderIndex,
  labels: t.labels,
  createdAt: t.createdAt.toISOString(),
  updatedAt: t.updatedAt.toISOString(),
  archivedAt: t.archivedAt ? t.archivedAt.toISOString() : null,
  subtasks: (t.subtasks ?? []).map(toSubtask),
});

const toSubtask = (s: PrismaTaskSubtask): TaskSubtask => ({
  id: s.id,
  taskId: s.taskId,
  title: s.title,
  isCompleted: s.isCompleted,
  orderIndex: s.orderIndex,
  createdAt: s.createdAt.toISOString(),
  updatedAt: s.updatedAt.toISOString(),
});

export const createTasksRepository = (db: PrismaClient = prisma): TasksRepository => {
  return {
    async listByUser(input) {
      const { userId, limit, status, priority, label, search } = input;
      const where: Prisma.TaskWhereInput = {
        userId,
        archivedAt: null,
      };

      if (status) where.status = toPrismaTaskStatus(status);
      if (priority) where.priority = toPrismaTaskPriority(priority);
      if (label) where.labels = { has: label };
      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      const rows = await db.task.findMany({
        where,
        include: {
          subtasks: { orderBy: { orderIndex: 'asc' } },
        },
        orderBy: [{ status: 'asc' }, { orderIndex: 'asc' }, { createdAt: 'desc' }],
        take: limit + 1,
      });

      const hasMore = rows.length > limit;
      const slice = hasMore ? rows.slice(0, limit) : rows;
      const items = slice.map(toTask);

      const lastItem = hasMore ? slice[slice.length - 1] : undefined;
      return {
        items,
        nextCursor: lastItem ? lastItem.id : null,
      };
    },

    async findById(input) {
      const row = await db.task.findFirst({
        where: { id: input.id, userId: input.userId, archivedAt: null },
        include: { subtasks: { orderBy: { orderIndex: 'asc' } } },
      });
      return row ? toTask(row) : null;
    },

    async create(input) {
      const row = await db.task.create({
        data: {
          userId: input.userId,
          title: input.title,
          description: input.description ?? null,
          status: input.status ? toPrismaTaskStatus(input.status) : undefined,
          priority: input.priority ? toPrismaTaskPriority(input.priority) : undefined,
          dueDate: input.dueDate,
          reminderAt: input.reminderAt,
          orderIndex: input.orderIndex ?? 0,
          labels: input.labels ?? [],
        },
        include: { subtasks: { orderBy: { orderIndex: 'asc' } } },
      });
      return toTask(row);
    },

    async update(input) {
      const { userId, id, ...data } = input;
      const row = await db.task.update({
        where: { id },
        data: {
          ...(data.title !== undefined && { title: data.title }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.status !== undefined && { status: toPrismaTaskStatus(data.status) }),
          ...(data.priority !== undefined && { priority: toPrismaTaskPriority(data.priority) }),
          ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
          ...(data.reminderAt !== undefined && { reminderAt: data.reminderAt }),
          ...(data.orderIndex !== undefined && { orderIndex: data.orderIndex }),
          ...(data.labels !== undefined && { labels: data.labels }),
        },
        include: { subtasks: { orderBy: { orderIndex: 'asc' } } },
      });
      void userId;
      return toTask(row);
    },

    async remove(input) {
      await db.task.delete({ where: { id: input.id } });
      void input.userId;
    },

    async reorder(input) {
      await db.$transaction(
        input.items.map((item) =>
          db.task.update({
            where: { id: item.id },
            data: {
              orderIndex: item.orderIndex,
              ...(item.status && { status: toPrismaTaskStatus(item.status) }),
            },
          }),
        ),
      );
    },

    async addSubtask(input) {
      const row = await db.taskSubtask.create({
        data: {
          taskId: input.taskId,
          title: input.title,
          isCompleted: input.isCompleted ?? false,
          orderIndex: input.orderIndex ?? 0,
        },
      });
      return toSubtask(row);
    },

    async updateSubtask(input) {
      const { id, taskId, ...data } = input;
      const row = await db.taskSubtask.update({
        where: { id },
        data: {
          ...(data.title !== undefined && { title: data.title }),
          ...(data.isCompleted !== undefined && { isCompleted: data.isCompleted }),
          ...(data.orderIndex !== undefined && { orderIndex: data.orderIndex }),
        },
      });
      void taskId;
      return toSubtask(row);
    },

    async removeSubtask(input) {
      await db.taskSubtask.delete({ where: { id: input.id } });
    },
  };
};
