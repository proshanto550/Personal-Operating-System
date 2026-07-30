import { useMemo, useState } from 'react';
import clsx from 'clsx';
import type { Goal, GoalStatus } from '@/modules/goals';
import {
  useDeleteGoal,
  useGoalAnalytics,
  useGoalProgressTimeline,
  useGoals,
} from '@/modules/goals';
import {
  CadencePill,
  CompletionByCadenceChart,
  CreateGoalDialog,
  GoalCard,
  GoalDetailDrawer,
  PriorityDistributionChart,
  ProgressTimelineChart,
  StatusBreakdownChart,
} from '@/components/goals';

const STATUS_FILTERS: Array<{ value: GoalStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
];

export function DashboardGoalsPage() {
  const [statusFilter, setStatusFilter] = useState<GoalStatus | 'all'>('all');
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const goalsQuery = useGoals(
    statusFilter === 'all' ? {} : { status: statusFilter, limit: 100 },
  );
  const analyticsQuery = useGoalAnalytics(30);
  const timelineQuery = useGoalProgressTimeline(30);
  const deleteGoal = useDeleteGoal();

  const goals = goalsQuery.data?.items ?? [];
  const analytics = analyticsQuery.data;
  const timeline = timelineQuery.data ?? [];

  const sortedGoals = useMemo(
    () =>
      [...goals].sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        const ad = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const bd = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        return ad - bd;
      }),
    [goals],
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Goals</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track outcomes, milestones, and key results.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
        >
          + New goal
        </button>
      </header>

      {/* KPI strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Kpi label="Total" value={analytics?.totals.total ?? goals.length} loading={analyticsQuery.isLoading} />
        <Kpi
          label="Active"
          value={analytics?.totals.active ?? '—'}
          loading={analyticsQuery.isLoading}
          tone="sky"
        />
        <Kpi
          label="Completed"
          value={analytics?.totals.completed ?? '—'}
          loading={analyticsQuery.isLoading}
          tone="emerald"
        />
        <Kpi
          label="Overdue"
          value={analytics?.totals.overdue ?? '—'}
          loading={analyticsQuery.isLoading}
          tone="rose"
        />
        <Kpi
          label="Mean progress"
          value={analytics ? `${Math.round(analytics.totals.meanProgress)}%` : '—'}
          loading={analyticsQuery.isLoading}
          tone="amber"
        />
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Progress timeline" subtitle="Average completion across active goals (30 days)">
          {timelineQuery.isLoading ? (
            <ChartSkeleton />
          ) : (
            <ProgressTimelineChart data={timeline} />
          )}
        </ChartCard>

        <ChartCard title="Completion by cadence" subtitle="Total vs completed">
          {analyticsQuery.isLoading ? (
            <ChartSkeleton />
          ) : (
            <CompletionByCadenceChart data={analytics?.byCadence ?? []} />
          )}
        </ChartCard>

        <ChartCard title="Status breakdown" subtitle="Current distribution">
          {analyticsQuery.isLoading ? (
            <ChartSkeleton />
          ) : (
            <StatusBreakdownChart data={analytics?.byStatus ?? []} />
          )}
        </ChartCard>

        <ChartCard title="Priority distribution" subtitle="Active goals by priority">
          {analyticsQuery.isLoading ? (
            <ChartSkeleton />
          ) : (
            <PriorityDistributionChart data={analytics?.byPriority ?? []} />
          )}
        </ChartCard>
      </section>

      {/* Goal list */}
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
                  ? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-200'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {goalsQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-36 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : sortedGoals.length === 0 ? (
          <EmptyState onCreate={() => setCreateOpen(true)} />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sortedGoals.map((g: Goal) => (
              <div key={g.id} className="relative">
                <GoalCard
                  goal={g}
                  isSelected={selectedGoalId === g.id}
                  onSelect={(goal) => setSelectedGoalId(goal.id)}
                />
                {selectedGoalId === g.id ? (
                  <div className="absolute right-2 top-2 flex gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete goal "${g.title}"?`)) {
                          deleteGoal.mutate(g.id, {
                            onSuccess: () => setSelectedGoalId(null),
                          });
                        }
                      }}
                      className="rounded-md bg-white/80 px-2 py-0.5 text-xs text-rose-500 shadow hover:bg-rose-50 dark:bg-slate-800/80"
                    >
                      Delete
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      <GoalDetailDrawer goalId={selectedGoalId} onClose={() => setSelectedGoalId(null)} />
      <CreateGoalDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}

// ─────────────────────────── Subcomponents ───────────────────────────

interface KpiProps {
  label: string;
  value: number | string;
  loading?: boolean;
  tone?: 'sky' | 'emerald' | 'rose' | 'amber';
}

function Kpi({ label, value, loading, tone = 'sky' }: KpiProps) {
  const accent =
    tone === 'emerald'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'rose'
        ? 'text-rose-600 dark:text-rose-400'
        : tone === 'amber'
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-sky-600 dark:text-sky-400';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div className={clsx('mt-1 text-2xl font-bold tabular-nums', loading ? 'animate-pulse text-slate-300' : accent)}>
        {loading ? '—' : value}
      </div>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <header className="mb-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">{title}</h3>
        {subtitle ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        ) : null}
      </header>
      {children}
    </div>
  );
}

function ChartSkeleton() {
  return <div className="h-60 w-full animate-pulse rounded-md bg-slate-100 dark:bg-slate-800" />;
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
      <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">No goals yet</h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Create your first goal to start tracking outcomes.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-4 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
      >
        + New goal
      </button>
    </div>
  );
}

// CadencePill is currently used only indirectly via GoalCard; re-export to keep
// tree-shakers happy in case future pages need it standalone.
export { CadencePill };