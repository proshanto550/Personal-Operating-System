import type {
  Project,
  ProjectColumn,
  Task,
  TaskDependency,
} from './projects.types';

export interface ProjectsRepository {
  listProjects(userId: string): Promise<Project[]>;
  findProject(input: { userId: string; id: string }): Promise<Project | null>;
  createProject(input: { userId: string } & Omit<Project, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Project>;
  updateProject(input: { userId: string; id: string } & Partial<Project>): Promise<Project>;
  removeProject(input: { userId: string; id: string }): Promise<void>;

  // columns
  listColumns(projectId: string): Promise<ProjectColumn[]>;
  createColumn(input: { projectId: string } & Omit<ProjectColumn, 'id' | 'projectId'>): Promise<ProjectColumn>;
  updateColumn(input: { id: string } & Partial<ProjectColumn>): Promise<ProjectColumn>;
  removeColumn(id: string): Promise<void>;

  // tasks
  listTasks(input: {
    projectId: string;
    userId: string;
    status?: Task['status'];
    priority?: Task['priority'];
    cursor?: string;
    limit: number;
  }): Promise<{ items: Task[]; nextCursor: string | null }>;
  findTask(input: { userId: string; id: string }): Promise<Task | null>;
  createTask(input: { projectId: string; userId: string } & Omit<Task, 'id' | 'projectId' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Task>;
  updateTask(input: { userId: string; id: string } & Partial<Task>): Promise<Task>;
  removeTask(input: { userId: string; id: string }): Promise<void>;

  // dependencies
  addDependency(input: Omit<TaskDependency, 'id' | 'createdAt'>): Promise<TaskDependency>;
  removeDependency(input: { id: string; userId: string }): Promise<void>;
  listDependencies(taskId: string): Promise<TaskDependency[]>;
}

export const createProjectsRepository = (): ProjectsRepository => {
  throw new Error('projects.repository not implemented');
};