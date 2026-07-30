export type TaskStatus =
  | 'backlog'
  | 'todo'
  | 'in_progress'
  | 'in_review'
  | 'done'
  | 'cancelled';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskSubtask = {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
};

export type Task = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  reminderAt: string | null;
  orderIndex: number;
  labels: string[];
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
};

export type TaskWithRelations = Task & {
  subtasks: TaskSubtask[];
};
