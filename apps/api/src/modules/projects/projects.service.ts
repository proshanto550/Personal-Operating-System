import type { ProjectsRepository } from './projects.repository';
import type { Project, ProjectColumn, Task, TaskDependency } from './projects.types';
import type {
  AddTaskDependencyDto,
  CreateColumnDto,
  CreateProjectDto,
  CreateTaskDto,
  ListTasksQuery,
  UpdateProjectDto,
  UpdateTaskDto,
} from './projects.schema';

export interface ProjectsService {
  listProjects(userId: string): Promise<Project[]>;
  getProject(input: { userId: string; id: string }): Promise<Project>;
  createProject(input: { userId: string } & CreateProjectDto): Promise<Project>;
  updateProject(input: { userId: string; id: string } & UpdateProjectDto): Promise<Project>;
  removeProject(input: { userId: string; id: string }): Promise<void>;

  listColumns(input: { userId: string; projectId: string }): Promise<ProjectColumn[]>;
  createColumn(input: { userId: string; projectId: string } & CreateColumnDto): Promise<ProjectColumn>;
  updateColumn(input: { userId: string; id: string } & Partial<ProjectColumn>): Promise<ProjectColumn>;
  removeColumn(input: { userId: string; id: string }): Promise<void>;

  listTasks(input: { userId: string; projectId: string } & ListTasksQuery): Promise<{ items: Task[]; nextCursor: string | null }>;
  getTask(input: { userId: string; id: string }): Promise<Task>;
  createTask(input: { userId: string; projectId: string } & CreateTaskDto): Promise<Task>;
  updateTask(input: { userId: string; id: string } & UpdateTaskDto): Promise<Task>;
  removeTask(input: { userId: string; id: string }): Promise<void>;

  addDependency(input: { userId: string; sourceTaskId: string } & AddTaskDependencyDto): Promise<TaskDependency>;
  removeDependency(input: { userId: string; id: string }): Promise<void>;
  listDependencies(input: { userId: string; taskId: string }): Promise<TaskDependency[]>;
}

export const createProjectsService = (_repo: ProjectsRepository): ProjectsService => {
  throw new Error('projects.service not implemented');
};