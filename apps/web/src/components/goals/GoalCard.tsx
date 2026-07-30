import clsx from 'clsx';
import type { Goal } from '@/modules/goals';
import { CadencePill } from './CadencePill';
import { PriorityBadge } from './PriorityBadge';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';

interface GoalCardProps {
  goal: Goal;
  onSelect?: (goal: Goal) => void;
  isSelected?: boolean;
}

const formatDate = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

export function GoalCard({ goal, onSelect, isSelected }: GoalCardProps) {
  const due = formatDate(goal.dueDate);
  const overdue = goal.dueDate && goal.status !== 'completed'
    ? new Date(goal.dueDate).getTime() < Date.now()
    : false;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(goal)}
      className={clsx(
        'group flex w-full flex-col gap-3 rounded-xl border bg-white p-4 text-left shadow-sm transition hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500',
        isSelected
          ? 'border-sky-500 ring-2 ring-sky-200 dark:ring-sky-900'
          : 'border-slate-200 dark:border-slate-700 dark:bg-slate-900',
        !isSelected && 'dark:bg-slate-900',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-1 text-base font-semibold text-slate-900 dark:text-slate-100">
          {goal.title}
        </h3>
        <StatusBadge status={goal.status} />
      </div>

      {goal.description ? (
        <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{goal.description}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={goal.priority} />
        <CadencePill cadence={goal.cadence} />
        {due ? (
          <span
            className={clsx(
              'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
              overdue
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
            )}
          >
            Due {due}
          </span>
        ) : null}
      </div>

      <ProgressBar value={goal.progressPercent} showLabel size="sm" />
    </button>
  );
}