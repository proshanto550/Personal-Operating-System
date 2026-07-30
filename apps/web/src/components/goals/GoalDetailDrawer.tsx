import { useEffect } from 'react';
import clsx from 'clsx';
import {
  useAddKeyResult,
  useAddMilestone,
  useGoalFull,
  useRemoveKeyResult,
  useRemoveMilestone,
  useSetKeyResultProgress,
  useUpdateGoal,
  useUpdateMilestone,
} from '@/modules/goals';
import type { GoalStatus, GoalWithRelations, MilestoneStatus } from '@/modules/goals';
import { CadencePill } from './CadencePill';
import { KeyResultCard } from './KeyResultCard';
import { MilestoneList } from './MilestoneList';
import { PriorityBadge } from './PriorityBadge';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';

interface GoalDetailDrawerProps {
  goalId: string | null;
  onClose: () => void;
}

export function GoalDetailDrawer({ goalId, onClose }: GoalDetailDrawerProps) {
  const open = Boolean(goalId);
  const { data: goal, isLoading, error } = useGoalFull(goalId ?? undefined);

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      aria-hidden={!open}
      className={clsx(
        'fixed inset-0 z-40 transition',
        open ? 'pointer-events-auto' : 'pointer-events-none',
      )}
    >
      <div
        onClick={onClose}
        className={clsx(
          'absolute inset-0 bg-black/40 transition-opacity',
          open ? 'opacity-100' : 'opacity-0',
        )}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Goal detail"
        className={clsx(
          'absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl transition-transform dark:bg-slate-900',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        {goalId ? <DrawerBody goalId={goalId} goal={goal} isLoading={isLoading} error={error} onClose={onClose} /> : null}
      </aside>
    </div>
  );
}

function DrawerBody({
  goalId,
  goal,
  isLoading,
  error,
  onClose,
}: {
  goalId: string;
  goal: GoalWithRelations | undefined;
  isLoading: boolean;
  error: unknown;
  onClose: () => void;
}) {
  const updateGoal = useUpdateGoal(goalId);
  const addMilestone = useAddMilestone(goalId);
  const updateMilestone = useUpdateMilestone(goalId);
  const removeMilestone = useRemoveMilestone(goalId);
  const addKeyResult = useAddKeyResult(goalId);
  const setKeyResultProgress = useSetKeyResultProgress(goalId);
  const removeKeyResult = useRemoveKeyResult(goalId);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-slate-400">
        Loading goal…
      </div>
    );
  }

  if (error || !goal) {
    return (
      <div className="p-6">
        <p className="text-sm text-rose-500">Could not load this goal.</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600"
        >
          Close
        </button>
      </div>
    );
  }

  const changeStatus = (next: GoalStatus) => updateGoal.mutate({ status: next });

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-start justify-between gap-3 border-b border-slate-200 p-6 dark:border-slate-800">
        <div className="min-w-0">
          <h2 className="line-clamp-2 text-xl font-semibold text-slate-900 dark:text-slate-50">
            {goal.title}
          </h2>
          {goal.description ? (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{goal.description}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <StatusBadge status={goal.status} />
            <PriorityBadge priority={goal.priority} />
            <CadencePill cadence={goal.cadence} />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Close drawer"
        >
          ✕
        </button>
      </header>

      <div className="flex-1 space-y-6 overflow-y-auto p-6">
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Progress
          </h3>
          <ProgressBar value={goal.progressPercent} showLabel size="md" />
          {goal.dueDate ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Due {new Date(goal.dueDate).toLocaleDateString()}
            </p>
          ) : null}
        </section>

        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Status
          </h3>
          <div className="flex flex-wrap gap-2">
            {(['draft', 'active', 'paused', 'completed', 'archived'] as GoalStatus[]).map((s) => (
              <button
                key={s}
                type="button"
                disabled={goal.status === s || updateGoal.isPending}
                onClick={() => changeStatus(s)}
                className={clsx(
                  'rounded-md border px-2.5 py-1 text-xs font-medium capitalize',
                  goal.status === s
                    ? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-200'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Milestones ({goal.milestones.length})</span>
          </h3>
          <MilestoneList
            milestones={goal.milestones}
            onAdd={(title) => addMilestone.mutate({ title })}
            onToggle={(m, next) =>
              updateMilestone.mutate({ milestoneId: m.id, payload: { status: next as MilestoneStatus } })
            }
            onRemove={(m) => removeMilestone.mutate(m.id)}
            pending={addMilestone.isPending || updateMilestone.isPending || removeMilestone.isPending}
          />
        </section>

        <section>
          <h3 className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Key Results ({goal.keyResults.length})</span>
          </h3>
          {goal.keyResults.length === 0 ? (
            <p className="text-sm text-slate-400">No key results yet.</p>
          ) : (
            <div className="space-y-3">
              {goal.keyResults.map((kr) => (
                <KeyResultCard
                  key={kr.id}
                  keyResult={kr}
                  pending={setKeyResultProgress.isPending || removeKeyResult.isPending}
                  onProgressChange={(currentValue, _note) =>
                    setKeyResultProgress.mutate({
                      keyResultId: kr.id,
                      payload: { currentValue, note: _note },
                    })
                  }
                  onRemove={() => removeKeyResult.mutate(kr.id)}
                />
              ))}
            </div>
          )}
          <form
            className="mt-3 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = new FormData(form);
              const title = String(data.get('title') ?? '').trim();
              const unit = String(data.get('unit') ?? 'number');
              const startValue = Number(data.get('startValue') ?? 0);
              const targetValue = Number(data.get('targetValue') ?? 100);
              if (!title || Number.isNaN(targetValue)) return;
              addKeyResult.mutate({
                title,
                unit: unit as 'percent' | 'number' | 'currency' | 'boolean',
                startValue,
                targetValue,
                currentValue: startValue,
              });
              form.reset();
            }}
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                name="title"
                placeholder="New key result…"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
              <select
                name="unit"
                defaultValue="number"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="percent">Percent</option>
                <option value="number">Number</option>
                <option value="currency">Currency</option>
                <option value="boolean">Boolean</option>
              </select>
              <input
                name="startValue"
                type="number"
                defaultValue={0}
                step="any"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
              <input
                name="targetValue"
                type="number"
                defaultValue={100}
                step="any"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              disabled={addKeyResult.isPending}
              className="rounded-md bg-sky-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50"
            >
              Add key result
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}