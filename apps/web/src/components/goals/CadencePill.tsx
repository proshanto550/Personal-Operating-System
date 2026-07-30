import clsx from 'clsx';
import type { GoalCadence } from '@/modules/goals';

const CADENCE_LABEL: Record<GoalCadence, string> = {
  one_off: 'One-off',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
};

export function CadencePill({ cadence, className }: { cadence: GoalCadence; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
        className,
      )}
    >
      {CADENCE_LABEL[cadence]}
    </span>
  );
}

export const CADENCE_LABEL_MAP = CADENCE_LABEL;