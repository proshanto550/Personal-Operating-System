import { useState } from 'react';
import clsx from 'clsx';
import type { GoalKeyResult } from '@/modules/goals';
import { ProgressBar } from './ProgressBar';

interface KeyResultCardProps {
  keyResult: GoalKeyResult;
  onProgressChange?: (currentValue: number, note?: string) => void;
  onRemove?: () => void;
  pending?: boolean;
}

const computePercent = (kr: GoalKeyResult): number => {
  if (kr.unit === 'boolean') return kr.currentValue > 0 ? 100 : 0;
  if (kr.unit === 'percent') return Math.min(100, Math.max(0, kr.currentValue));
  const range = kr.targetValue - kr.startValue;
  if (range === 0) return kr.currentValue >= kr.targetValue ? 100 : 0;
  return Math.min(100, Math.max(0, ((kr.currentValue - kr.startValue) / range) * 100));
};

const formatValue = (kr: GoalKeyResult, value: number): string => {
  if (kr.unit === 'currency') return `$${value.toLocaleString()}`;
  if (kr.unit === 'percent') return `${Math.round(value)}%`;
  if (kr.unit === 'boolean') return value > 0 ? 'Done' : 'Not done';
  return value.toLocaleString();
};

export function KeyResultCard({ keyResult, onProgressChange, onRemove, pending }: KeyResultCardProps) {
  const [draftValue, setDraftValue] = useState<number>(keyResult.currentValue);
  const percent = computePercent(keyResult);

  const commit = () => {
    if (draftValue !== keyResult.currentValue) onProgressChange?.(draftValue);
  };

  const bump = (delta: number) => {
    const next = Math.max(0, draftValue + delta);
    setDraftValue(next);
    onProgressChange?.(next);
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {keyResult.title}
          </h4>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {formatValue(keyResult, keyResult.currentValue)} of{' '}
            {formatValue(keyResult, keyResult.targetValue)}
          </p>
        </div>
        {onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            disabled={pending}
            className="text-xs text-slate-400 hover:text-rose-500 disabled:opacity-50"
          >
            Remove
          </button>
        ) : null}
      </div>

      <div className="mt-3">
        <ProgressBar value={percent} showLabel size="sm" />
      </div>

      {onProgressChange ? (
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => bump(-1)}
            disabled={pending}
            className="rounded-md border border-slate-300 px-2 py-1 text-sm hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            −
          </button>
          <input
            type="number"
            value={draftValue}
            onChange={(e) => setDraftValue(Number(e.target.value))}
            onBlur={commit}
            disabled={pending}
            className={clsx(
              'w-20 rounded-md border border-slate-300 px-2 py-1 text-center text-sm tabular-nums',
              'focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500',
              'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100',
            )}
          />
          <button
            type="button"
            onClick={() => bump(1)}
            disabled={pending}
            className="rounded-md border border-slate-300 px-2 py-1 text-sm hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            +
          </button>
          {pending ? <span className="text-xs text-slate-400">Saving…</span> : null}
        </div>
      ) : null}
    </div>
  );
}