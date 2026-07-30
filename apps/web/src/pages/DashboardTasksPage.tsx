import { useState } from 'react';
import type { Task, TaskPriority, TaskStatus } from '@/modules/tasks';
import { useTasks } from '@/modules/tasks';
import {
  CreateTaskDialog,
  TaskBoard,
  TaskCalendarView,
  TaskCard,
  TaskDetailDrawer,
} from '@/components/tasks';
import clsx from 'clsx';

type ViewMode = 'board' | 'list' | 'calendar';

const PRIORITY_FILTERS: Array<{ value: TaskPriority | 'all'; label: string }> = [
  { value: 'all', label: 'All Priorities' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export function DashboardTasksPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createInitialStatus, setCreateInitialStatus] = useState<TaskStatus>('todo');

  const tasksQuery = useTasks(
    priorityFilter === 'all' ? {} : { priority: priorityFilter },
  );

  const rawTasks = tasksQuery.data ?? [];

  const filteredTasks = rawTasks.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      t.labels.some((l) => l.toLowerCase().includes(q))
    );
  });

  const handleOpenCreateInColumn = (status: TaskStatus) => {
    setCreateInitialStatus(status);
    setCreateOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your daily workflow, subtasks, priorities, and schedule.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCreateInitialStatus('todo');
              setCreateOpen(true);
            }}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 shadow-sm"
          >
            + New Task
          </button>
        </div>
      </header>

      {/* Control Strip: Views & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* View mode buttons */}
        <div className="flex items-center rounded-lg border border-slate-200 p-1 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <button
            type="button"
            onClick={() => setViewMode('board')}
            className={clsx(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
              viewMode === 'board'
                ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-800 dark:text-sky-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
            )}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2m0 10V7m6 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
            </svg>
            Board
          </button>

          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={clsx(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
              viewMode === 'list'
                ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-800 dark:text-sky-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
            )}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            List
          </button>

          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={clsx(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
              viewMode === 'calendar'
                ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-800 dark:text-sky-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
            )}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Calendar
          </button>
        </div>

        {/* Search and Priority filters */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks or #labels..."
            className="w-48 sm:w-64 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {PRIORITY_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {tasksQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : filteredTasks.length === 0 && search ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500">No tasks match your search "{search}".</p>
        </div>
      ) : viewMode === 'board' ? (
        <TaskBoard
          tasks={filteredTasks}
          onSelectTask={setSelectedTask}
          onCreateInColumn={handleOpenCreateInColumn}
        />
      ) : viewMode === 'list' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((t) => (
            <TaskCard key={t.id} task={t} onSelect={setSelectedTask} />
          ))}
        </div>
      ) : (
        <TaskCalendarView tasks={filteredTasks} onSelectTask={setSelectedTask} />
      )}

      {/* Dialogs */}
      <CreateTaskDialog
        open={createOpen}
        initialStatus={createInitialStatus}
        onClose={() => setCreateOpen(false)}
      />

      <TaskDetailDrawer
        taskId={selectedTask?.id ?? null}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  );
}