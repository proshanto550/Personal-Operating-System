import clsx from 'clsx';
import { formatMoney } from './format';

interface FinanceKPIProps {
  label: string;
  value: string | number;
  currency?: string;
  loading?: boolean;
  tone?: 'emerald' | 'rose' | 'indigo' | 'amber' | 'slate';
  hint?: string;
}

const TONE_CLASSES: Record<NonNullable<FinanceKPIProps['tone']>, string> = {
  emerald: 'text-emerald-600 dark:text-emerald-400',
  rose: 'text-rose-600 dark:text-rose-400',
  indigo: 'text-indigo-600 dark:text-indigo-400',
  amber: 'text-amber-600 dark:text-amber-400',
  slate: 'text-slate-700 dark:text-slate-200',
};

export function FinanceKPI({
  label,
  value,
  currency,
  loading,
  tone = 'slate',
  hint,
}: FinanceKPIProps) {
  const display =
    typeof value === 'number'
      ? formatMoney(value, currency ?? 'USD')
      : value;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div
        className={clsx(
          'mt-1 text-2xl font-bold tabular-nums',
          loading ? 'animate-pulse text-slate-300' : TONE_CLASSES[tone],
        )}
      >
        {loading ? '—' : display}
      </div>
      {hint && !loading ? (
        <div className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {hint}
        </div>
      ) : null}
    </div>
  );
}