import { useState } from 'react';
import clsx from 'clsx';
import type { GoalMilestone, MilestoneStatus } from '@/modules/goals';

interface MilestoneListProps {
  milestones: GoalMilestone[];
  onAdd?: (title: string) => void;
  onToggle?: (milestone: GoalMilestone, next: MilestoneStatus) => void;
  onRemove?: (milestone: GoalMilestone) => void;
  pending?: boolean;
}

const STATUS_GLYPH: Record<MilestoneStatus, string> = {
  pending: '○',
  in_progress: '◐',
  done: '●',
  skipped: '⊘',
};

const STATUS_TONE: Record<MilestoneStatus, string> = {
  pending: 'text-slate-400',
  in_progress: 'text-amber-500',
  done: 'text-emerald-500',
  skipped: 'text-zinc-400 line-through',
};

export function MilestoneList({
  milestones,
  onAdd,
  onToggle,
  onRemove,
  pending,
}: MilestoneListProps) {
  const [newTitle, setNewTitle] = useState('');

  const submit = () => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onAdd?.(trimmed);
    setNewTitle('');
  };

  return (
    <div>
      <ul className="space-y-1">
        {milestones.map((m) => (
          <li
            key={m.id}
            className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <button
              type="button"
              disabled={!onToggle || pending}
              onClick={() => {
                const next: MilestoneStatus = m.status === 'done' ? 'pending' : 'done';
                onToggle?.(m, next);
              }}
              className={clsx('text-lg leading-none', STATUS_TONE[m.status])}
              aria-label={`Toggle milestone ${m.title}`}
            >
              {STATUS_GLYPH[m.status]}
            </button>
            <span
              className={clsx(
                'flex-1 text-sm',
                m.status === 'done' && 'text-slate-500 line-through dark:text-slate-400',
                m.status === 'skipped' && 'text-slate-400 line-through',
                m.status !== 'done' && m.status !== 'skipped' && 'text-slate-800 dark:text-slate-100',
              )}
            >
              {m.title}
            </span>
            {onRemove ? (
              <button
                type="button"
                onClick={() => onRemove(m)}
                disabled={pending}
                className="text-xs text-slate-400 hover:text-rose-500 disabled:opacity-50"
              >
                Remove
              </button>
            ) : null}
          </li>
        ))}
      </ul>

      {onAdd ? (
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Add a milestone…"
            disabled={pending}
            className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={submit}
            disabled={pending || !newTitle.trim()}
            className="rounded-md bg-sky-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50"
          >
            Add
          </button>
        </div>
      ) : null}
    </div>
  );
}