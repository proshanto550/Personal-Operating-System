import type { Task } from '@/modules/tasks';
import clsx from 'clsx';

interface TaskCardProps {
  task: Task;
  onSelect: (task: Task) => void;
  isDragging?: boolean;
}

const PRIORITY_STYLES: Record<string, string> = {
  urgent: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  high: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  medium: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
};

export function TaskCard({ task, onSelect, isDragging }: TaskCardProps) {
  const completedSubtasks = task.subtasks?.filter((s) => s.isCompleted).length ?? 0;
  const totalSubtasks = task.subtasks?.length ?? 0;

  const isOverdue =
    task.dueDate && task.status !== 'done' && new Date(task.dueDate).getTime() < Date.now();

  return (
    <div
      onClick={() => onSelect(task)}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      className={clsx(
        'group relative cursor-pointer rounded-xl border bg-white p-4 shadow-sm transition-all hover:shadow-md dark:bg-slate-900',
        isDragging ? 'opacity-40 border-dashed border-sky-400' : 'border-slate-200 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700',
      )}
    >
      <header className="flex items-start justify-between gap-2">
        <h4 className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 text-sm">
          {task.title}
        </h4>
        <span
          className={clsx(
            'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
            PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.medium,
          )}
        >
          {task.priority}
        </span>
      </header>

      {task.description ? (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
          {task.description}
        </p>
      ) : null}

      {/* Labels */}
      {task.labels && task.labels.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1">
          {task.labels.map((lbl) => (
            <span
              key={lbl}
              className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              #{lbl}
            </span>
          ))}
        </div>
      ) : null}

      <footer className="mt-3 flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        {/* Due date & reminder */}
        <div className="flex items-center gap-2">
          {task.dueDate ? (
            <span
              className={clsx(
                'flex items-center gap-1 font-medium',
                isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400',
              )}
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {new Date(task.dueDate).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          ) : null}

          {task.reminderAt ? (
            <span className="flex items-center text-amber-500" title="Reminder set">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </span>
          ) : null}
        </div>

        {/* Subtask counter */}
        {totalSubtasks > 0 ? (
          <div className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-400">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {completedSubtasks}/{totalSubtasks}
          </div>
        ) : null}
      </footer>
    </div>
  );
}
