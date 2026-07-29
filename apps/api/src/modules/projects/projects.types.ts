/**
 * Projects domain types — projects, columns (kanban), tasks, dependencies.
 */
export type ProjectStatus = 'active' | 'paused' | 'completed' | 'archived';

export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectColumn {
  id: string;
  projectId: string;
  name: string;
  order: number;
  color: string | null;
  isDone: boolean;
}

export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'review' | 'done' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  projectId: string;
  userId: string;
  columnId: string | null;
  parentId: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  order: number;
  dueDate: string | null;
  estimateMinutes: number | null;
  createdAt: string;
  updatedAt: string;
}

export type TaskDependencyKind = 'blocks' | 'related';

export interface TaskDependency {
  id: string;
  sourceTaskId: string;
  targetTaskId: string;
  kind: TaskDependencyKind;
  createdAt: string;
}