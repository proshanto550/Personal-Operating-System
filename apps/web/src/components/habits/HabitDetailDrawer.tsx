import { useHabitAnalytics, useHabitLogs, useHabitStreak, useDeleteHabit, useUpdateHabit } from '@/modules/habits';
import type { Habit } from '@/modules/habits';
import { HabitHeatmap } from './HabitHeatmap';
import { HabitAnalyticsChart } from './HabitAnalyticsChart';

interface HabitDetailDrawerProps {
  habit: Habit | null;
  onClose: () => void;
}

export function HabitDetailDrawer({ habit, onClose }: HabitDetailDrawerProps) {
  const streakQuery = useHabitStreak(habit?.id ?? null);
  const logsQuery = useHabitLogs(habit?.id ?? null);
  const analyticsQuery = useHabitAnalytics(habit?.id ?? null, 12);
  const deleteHabit = useDeleteHabit();
  const updateHabit = useUpdateHabit();

  if (!habit) return null;

  const streak = streakQuery.data;
  const accentColor = habit.color ?? '#6366f1';

  const handleArchive = () => {
    updateHabit.mutate(
      { id: habit.id, payload: { status: 'archived' } },
      { onSuccess: onClose },
    );
  };

  const handleDelete = () => {
    if (confirm(`Delete habit "${habit.title}"? This cannot be undone.`)) {
      deleteHabit.mutate(habit.id, { onSuccess: onClose });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-md flex flex-col bg-white shadow-2xl dark:bg-slate-900 overflow-y-auto">
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800"
          style={{ borderTopColor: accentColor, borderTopWidth: '4px' }}
        >
          <div className="flex items-center gap-2">
            {habit.icon ? <span className="text-2xl">{habit.icon}</span> : null}
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">{habit.title}</h2>
              <p className="text-xs text-slate-500 capitalize">{habit.frequency} habit</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6 p-6">
          {/* Streak stats */}
          {streak ? (
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-2xl font-bold text-amber-500">🔥 {streak.currentStreak}</p>
                <p className="text-xs text-slate-500 mt-1">Current streak</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-2xl font-bold" style={{ color: accentColor }}>{streak.longestStreak}</p>
                <p className="text-xs text-slate-500 mt-1">Best streak</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/40">
                <p className="text-2xl font-bold text-emerald-500">{streak.completedThisWeek}</p>
                <p className="text-xs text-slate-500 mt-1">This week</p>
              </div>
            </div>
          ) : null}

          {/* Description */}
          {habit.description ? (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">About</h4>
              <p className="text-sm text-slate-700 dark:text-slate-300">{habit.description}</p>
            </div>
          ) : null}

          {/* Reminder */}
          {habit.reminderAt ? (
            <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
              <span>⏰</span>
              <span>Daily reminder at <strong>{habit.reminderAt}</strong></span>
            </div>
          ) : null}

          {/* Heatmap */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              12-Week History
            </h4>
            {logsQuery.isLoading ? (
              <div className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            ) : (
              <HabitHeatmap logs={logsQuery.data ?? []} color={accentColor} weeks={12} />
            )}
          </div>

          {/* Analytics bar chart */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Weekly Analytics
            </h4>
            {analyticsQuery.isLoading ? (
              <div className="h-40 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            ) : (
              <HabitAnalyticsChart data={analyticsQuery.data ?? []} color={accentColor} />
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleArchive}
              disabled={updateHabit.isPending || habit.status === 'archived'}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
            >
              Archive
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteHabit.isPending}
              className="rounded-md bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400"
            >
              Delete
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-4 py-1.5 text-xs font-medium dark:border-slate-700 dark:text-slate-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
