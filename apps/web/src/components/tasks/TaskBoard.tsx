import { useState } from 'react';
import type { Task, TaskStatus } from '@/modules/tasks';
import { useUpdateTask } from '@/modules/tasks';
import { TaskCard } from './TaskCard';
import clsx from 'clsx';

interface TaskBoardProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onCreateInColumn: (status: TaskStatus) => void;
}

const COLUMNS: Array<{ id: TaskStatus; label: string; color: string }> = [
  { id: 'todo', label: 'To Do', color: 'border-sky-500' },
  { id: 'in_progress', label: 'In Progress', color: 'border-amber-500' },
  { id: 'in_review', label: 'In Review', color: 'border-violet-500' },
  { id: 'done', label: 'Done', color: 'border-emerald-500' },
];

export function TaskBoard({ tasks, onSelectTask, onCreateInColumn }: TaskBoardProps) {
  const updateTask = useUpdateTask();
  const [activeDragStatus, setActiveDragStatus] = useState<TaskStatus | null>(null);

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    setActiveDragStatus(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status !== status) {
      updateTask.mutate({
        id: taskId,
        payload: { status },
      });
    }
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (activeDragStatus !== status) {
      setActiveDragStatus(status);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 min-h-[500px]">
      {COLUMNS.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.id);

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={() => setActiveDragStatus(null)}
            onDrop={(e) => handleDrop(e, col.id)}
            className={clsx(
              'flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/40 transition-colors',
              activeDragStatus === col.id ? 'bg-sky-50/80 border-sky-300 dark:bg-sky-950/30' : '',
            )}
          >
            {/* Column Header */}
            <header className={clsx('flex items-center justify-between pb-2 border-b-2 mb-3', col.color)}>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-800 text-sm dark:text-slate-200">
                  {col.label}
                </h3>
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {columnTasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onCreateInColumn(col.id)}
                className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                title={`Add task to ${col.label}`}
              >
                +
              </button>
            </header>

            {/* Task list inside column */}
            <div className="flex-1 space-y-3 overflow-y-auto">
              {columnTasks.length === 0 ? (
                <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-800 text-center text-xs text-slate-400">
                  Drag tasks here
                </div>
              ) : (
                columnTasks.map((t) => (
                  <TaskCard key={t.id} task={t} onSelect={onSelectTask} />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
