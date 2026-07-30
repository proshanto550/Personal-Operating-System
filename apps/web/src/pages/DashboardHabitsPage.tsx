import { useMemo, useState } from 'react';
import clsx from 'clsx';
import type { Habit, HabitStatus } from '@/modules/habits';
import { useHabits } from '@/modules/habits';
import {
  CreateHabitDialog,
  HabitCard,
  HabitDetailDrawer,
} from '@/components/habits';
import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function RepeatIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M17 1l4 4-4 4" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <path d="M7 23l-4-4 4-4" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

const STATUS_FILTERS: Array<{ value: HabitStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'archived', label: 'Archived' },
];

export function DashboardHabitsPage() {
  const [statusFilter, setStatusFilter] = useState<HabitStatus | 'all'>('active');
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const habitsQuery = useHabits(
    statusFilter === 'all' ? {} : { status: statusFilter },
  );

  const allHabitsQuery = useHabits({});
  const habits = habitsQuery.data ?? [];
  const allHabits = allHabitsQuery.data ?? [];
  const loading = habitsQuery.isLoading;

  // Aggregate KPIs across all habits (not just the filtered view).
  const kpis = useMemo(() => {
    const active = allHabits.filter((h) => h.status === 'active');
    const total = allHabits.length;
    return {
      total,
      active: active.length,
      paused: allHabits.filter((h) => h.status === 'paused').length,
      archived: allHabits.filter((h) => h.status === 'archived').length,
    };
  }, [allHabits]);

  const sortedHabits = useMemo(
    () =>
      [...habits].sort((a, b) => {
        // Active first, then paused, then archived.
        const order: Record<HabitStatus, number> = {
          active: 0,
          paused: 1,
          archived: 2,
        };
        if (order[a.status] !== order[b.status]) {
          return order[a.status] - order[b.status];
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }),
    [habits],
  );

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Habits"
        subtitle="Build momentum with daily and weekly rituals — log completions, grow streaks, and watch the heatmap fill in."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2.5 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5 hover:shadow-glow"
          >
            + Add habit
          </button>
        }
      />

      {/* KPI strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Kpi label="Total" value={kpis.total} loading={allHabitsQuery.isLoading} />
        <Kpi
          label="Active"
          value={kpis.active}
          loading={allHabitsQuery.isLoading}
          tone="emerald"
        />
        <Kpi
          label="Paused"
          value={kpis.paused}
          loading={allHabitsQuery.isLoading}
          tone="amber"
        />
        <Kpi
          label="Archived"
          value={kpis.archived}
          loading={allHabitsQuery.isLoading}
          tone="slate"
        />
      </section>

      {/* Getting-started panel */}
      {!loading && allHabits.length === 0 ? (
        <EmptyState onCreate={() => setCreateOpen(true)} />
      ) : (
        <>
          {/* Habits list */}
          <section>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setStatusFilter(f.value)}
                  className={clsx(
                    'rounded-full border px-3 py-1 text-xs font-medium',
                    statusFilter === f.value
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200'
                      : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800',
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800"
                  />
                ))}
              </div>
            ) : sortedHabits.length === 0 ? (
              <FilteredEmpty onCreate={() => setCreateOpen(true)} />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sortedHabits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    onSelect={(h) => setSelectedHabit(h)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <HabitDetailDrawer
        habit={selectedHabit}
        onClose={() => setSelectedHabit(null)}
      />
      <CreateHabitDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}

// ─────────────────── Subcomponents ───────────────────

interface KpiProps {
  label: string;
  value: number | string;
  loading?: boolean;
  tone?: 'emerald' | 'amber' | 'slate';
}

function Kpi({ label, value, loading, tone = 'slate' }: KpiProps) {
  const accent =
    tone === 'emerald'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'amber'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-slate-700 dark:text-slate-200';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div
        className={clsx(
          'mt-1 text-2xl font-bold tabular-nums',
          loading ? 'animate-pulse text-slate-300' : accent,
        )}
      >
        {loading ? '—' : value}
      </div>
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300">
        <RepeatIcon />
      </div>
      <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">
        No habits yet
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        Create your first habit to start tracking daily wins and growing streaks.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-4 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        + Add habit
      </button>
    </div>
  );
}

function FilteredEmpty({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Nothing here yet.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-3 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
      >
        + Add habit
      </button>
    </div>
  );
}