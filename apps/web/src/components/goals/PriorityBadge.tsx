import clsx from 'clsx';
import type { GoalPriority } from '@/modules/goals';

const PRIORITY_STYLES: Record<GoalPriority, string> = {
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  high: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
};

const PRIORITY_ICON: Record<GoalPriority, string> = {
  low: '▁',
  medium: '▄',
  high: '█',
};

export function PriorityBadge({ priority, className }: { priority: GoalPriority; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium capitalize',
        PRIORITY_STYLES[priority],
        className,
      )}
    >
      <span aria-hidden className="text-[10px] leading-none">
        {PRIORITY_ICON[priority]}
      </span>
      {priority}
    </span>
  );
}