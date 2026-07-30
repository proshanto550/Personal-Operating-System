import clsx from 'clsx';

interface ProgressBarProps {
  value: number;
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

/**
 * 0-100 progress bar. Color shifts: red below 33, amber 33-66, emerald above.
 */
export function ProgressBar({ value, className, showLabel = false, size = 'md' }: ProgressBarProps) {
  const safe = Math.min(100, Math.max(0, Math.round(value)));
  const tone =
    safe >= 67 ? 'bg-emerald-500' : safe >= 34 ? 'bg-amber-500' : 'bg-rose-500';

  return (
    <div className={clsx('w-full', className)}>
      <div
        className={clsx(
          'w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700',
          size === 'sm' ? 'h-1.5' : 'h-2.5',
        )}
        role="progressbar"
        aria-valuenow={safe}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={clsx('h-full rounded-full transition-all duration-500', tone)}
          style={{ width: `${safe}%` }}
        />
      </div>
      {showLabel ? (
        <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Progress</span>
          <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
            {safe}%
          </span>
        </div>
      ) : null}
    </div>
  );
}