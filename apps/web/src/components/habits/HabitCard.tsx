import { useState } from 'react';
import clsx from 'clsx';
import type { Habit } from '@/modules/habits';
import { useHabitStreak, useLogHabit, useUnlogHabit } from '@/modules/habits';
import { useHabitLogs } from '@/modules/habits';

interface HabitCardProps {
  habit: Habit;
  onSelect: (habit: Habit) => void;
}

const FREQ_LABELS: Record<string, string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  custom: 'Custom',
};

const today = () => new Date().toISOString().slice(0, 10);

export function HabitCard({ habit, onSelect }: HabitCardProps) {
  const todayStr = today();
  const streakQuery = useHabitStreak(habit.id);
  const logsQuery = useHabitLogs(habit.id, todayStr, todayStr);

  const logMutation = useLogHabit();
  const unlogMutation = useUnlogHabit();

  const isCompletedToday = (logsQuery.data ?? []).some((l) => l.occurredOn === todayStr);
  const streak = streakQuery.data;

  const [pressed, setPressed] = useState(false);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPressed(true);
    if (isCompletedToday) {
      unlogMutation.mutate({ id: habit.id, occurredOn: todayStr }, { onSettled: () => setPressed(false) });
    } else {
      logMutation.mutate({ id: habit.id, occurredOn: todayStr }, { onSettled: () => setPressed(false) });
    }
  };

  const accentColor = habit.color ?? '#6366f1';
  const weekProgress = streak ? Math.min(1, (streak.completedThisWeek) / (streak.targetPerWeek ?? 7)) : 0;

  return (
    <div
      onClick={() => onSelect(habit)}
      className="group relative cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Color accent bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
        style={{ backgroundColor: accentColor }}
      />

      <div className="pl-3">
        <div className="flex items-start justify-between gap-3">
          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {habit.icon ? (
                <span className="text-xl" aria-hidden>{habit.icon}</span>
              ) : null}
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {habit.title}
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {FREQ_LABELS[habit.frequency] ?? habit.frequency}
              {habit.targetPerWeek ? ` · ${habit.targetPerWeek}×/week` : ''}
              {habit.reminderAt ? ` · ⏰ ${habit.reminderAt}` : ''}
            </p>
          </div>

          {/* Check button */}
          <button
            type="button"
            onClick={toggle}
            disabled={pressed || logMutation.isPending || unlogMutation.isPending}
            className={clsx(
              'shrink-0 flex h-10 w-10 items-center justify-center rounded-full border-2 text-lg font-bold transition-all',
              isCompletedToday
                ? 'border-emerald-500 bg-emerald-500 text-white shadow-md scale-105'
                : 'border-slate-300 text-slate-400 hover:border-emerald-400 hover:text-emerald-500 dark:border-slate-700',
            )}
            title={isCompletedToday ? 'Mark incomplete' : 'Mark complete'}
          >
            {isCompletedToday ? '✓' : ''}
          </button>
        </div>

        {/* Weekly progress bar */}
        {habit.targetPerWeek ? (
          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
              <span>This week</span>
              <span className="font-semibold">{streak?.completedThisWeek ?? 0}/{habit.targetPerWeek}</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.round(weekProgress * 100)}%`,
                  backgroundColor: accentColor,
                }}
              />
            </div>
          </div>
        ) : null}

        {/* Streak badge */}
        {streak && streak.currentStreak > 0 ? (
          <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <span>🔥</span>
            <span>{streak.currentStreak} day streak</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
