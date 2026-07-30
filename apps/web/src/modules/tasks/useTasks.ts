import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tasksApi, type CreateTaskPayload, type ListTasksParams, type ReorderItem, type UpdateTaskPayload } from './tasksApi';
import type { Task, TaskSubtask } from './tasks.types';

export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (params: ListTasksParams) => [...taskKeys.lists(), params] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};

export const useTasks = (params: ListTasksParams = {}) =>
  useQuery<Task[]>({
    queryKey: taskKeys.list(params),
    queryFn: ({ signal }) => tasksApi.listTasks(params, signal),
    staleTime: 15_000,
  });

export const useTask = (id: string | null) =>
  useQuery<Task>({
    queryKey: taskKeys.detail(id ?? ''),
    queryFn: ({ signal }) => tasksApi.getTask(id as string, signal),
    enabled: Boolean(id),
    staleTime: 15_000,
  });

export const useCreateTask = () => {
  const qc = useQueryClient();
  return useMutation<Task, Error, CreateTaskPayload>({
    mutationFn: (payload) => tasksApi.createTask(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: taskKeys.all }),
  });
};

export const useUpdateTask = () => {
  const qc = useQueryClient();
  return useMutation<Task, Error, { id: string; payload: UpdateTaskPayload }>({
    mutationFn: ({ id, payload }) => tasksApi.updateTask(id, payload),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
      qc.invalidateQueries({ queryKey: taskKeys.detail(id) });
    },
  });
};

export const useDeleteTask = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id) => tasksApi.deleteTask(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: taskKeys.all }),
  });
};

export const useReorderTasks = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, ReorderItem[]>({
    mutationFn: (items) => tasksApi.reorderTasks(items),
    onSuccess: () => qc.invalidateQueries({ queryKey: taskKeys.all }),
  });
};

export const useAddSubtask = () => {
  const qc = useQueryClient();
  return useMutation<TaskSubtask, Error, { taskId: string; title: string }>({
    mutationFn: ({ taskId, title }) => tasksApi.addSubtask(taskId, title),
    onSuccess: (_, { taskId }) => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
      qc.invalidateQueries({ queryKey: taskKeys.detail(taskId) });
    },
  });
};

export const useToggleSubtask = () => {
  const qc = useQueryClient();
  return useMutation<
    TaskSubtask,
    Error,
    { taskId: string; subtaskId: string; isCompleted: boolean }
  >({
    mutationFn: ({ taskId, subtaskId, isCompleted }) =>
      tasksApi.updateSubtask(taskId, subtaskId, { isCompleted }),
    onSuccess: (_, { taskId }) => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
      qc.invalidateQueries({ queryKey: taskKeys.detail(taskId) });
    },
  });
};

export const useDeleteSubtask = () => {
  const qc = useQueryClient();
  return useMutation<void, Error, { taskId: string; subtaskId: string }>({
    mutationFn: ({ taskId, subtaskId }) => tasksApi.deleteSubtask(taskId, subtaskId),
    onSuccess: (_, { taskId }) => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
      qc.invalidateQueries({ queryKey: taskKeys.detail(taskId) });
    },
  });
};
