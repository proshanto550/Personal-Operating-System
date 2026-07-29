import type { ReactNode } from 'react';
import { cna } from '@/lib/cna';

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: 'brand' | 'emerald' | 'rose' | 'amber' | 'sky' | 'slate';
  className?: string;
};

const toneRing: Record<NonNullable<EmptyStateProps['tone']>, string> = {
  brand:
    'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300 ring-brand-100 dark:ring-brand-500/20',
  emerald:
    'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300 ring-emerald-100 dark:ring-emerald-500/20',
  rose:
    'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300 ring-rose-100 dark:ring-rose-500/20',
  amber:
    'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300 ring-amber-100 dark:ring-amber-500/20',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300 ring-sky-100 dark:ring-sky-500/20',
  slate:
    'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 ring-slate-200 dark:ring-slate-700',
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = 'brand',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cna(
        'flex flex-col items-center justify-center text-center px-6 py-16 sm:py-20',
        className,
      )}
    >
      {icon && (
        <div
          className={cna(
            'mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl ring-1',
            toneRing[tone],
          )}
        >
          {icon}
        </div>
      )}
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
        {title}
      </h2>
      {description && (
        <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
