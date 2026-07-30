import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/http';
import type { Task, TaskPriority, TaskStatus, TaskSubtask } from './tasks.types';

export type CreateTaskPayload = {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  reminderAt?: string;
  labels?: string[];
  orderIndex?: number;
};

export type UpdateTaskPayload = Partial<CreateTaskPayload>;

export type ListTasksParams = {
  status?: TaskStatus;
  priority?: TaskPriority;
  label?: string;
  search?: string;
};

export type ReorderItem = {
  id: string;
  status?: TaskStatus;
  orderIndex: number;
};

const buildParams = (params: Record<string, unknown> | undefined) => {
  if (!params) return undefined;
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    out[k] = v as string | number;
  }
  return Object.keys(out).length > 0 ? out : undefined;
};

export const tasksApi = {
  listTasks: async (params: ListTasksParams = {}, signal?: AbortSignal): Promise<Task[]> => {
    return apiGet<Task[]>('/tasks', {
      params: buildParams(params),
      signal,
    });
  },

  getTask: async (id: string, signal?: AbortSignal): Promise<Task> => {
    return apiGet<Task>(`/tasks/${encodeURIComponent(id)}`, { signal });
  },

  createTask: async (payload: CreateTaskPayload): Promise<Task> => {
    return apiPost<Task, CreateTaskPayload>('/tasks', payload);
  },

  updateTask: async (id: string, payload: UpdateTaskPayload): Promise<Task> => {
    return apiPatch<Task, UpdateTaskPayload>(`/tasks/${encodeURIComponent(id)}`, payload);
  },

  deleteTask: async (id: string): Promise<void> => {
    await apiDelete<void>(`/tasks/${encodeURIComponent(id)}`);
  },

  reorderTasks: async (items: ReorderItem[]): Promise<void> => {
    await apiPatch<void, { items: ReorderItem[] }>('/tasks/reorder', { items });
  },

  // Subtasks
  addSubtask: async (taskId: string, title: string): Promise<TaskSubtask> => {
    return apiPost<TaskSubtask, { title: string }>(
      `/tasks/${encodeURIComponent(taskId)}/subtasks`,
      { title },
    );
  },

  updateSubtask: async (
    taskId: string,
    subtaskId: string,
    payload: { title?: string; isCompleted?: boolean },
  ): Promise<TaskSubtask> => {
    return apiPatch<TaskSubtask, typeof payload>(
      `/tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`,
      payload,
    );
  },

  deleteSubtask: async (taskId: string, subtaskId: string): Promise<void> => {
    await apiDelete<void>(
      `/tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`,
    );
  },
};
