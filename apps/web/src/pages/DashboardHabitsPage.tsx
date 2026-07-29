import { EmptyState } from '@/components/ui';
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

export function DashboardHabitsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Habits"
        subtitle="Daily and weekly rituals, streaks, and momentum tracking."
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2.5 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5 hover:shadow-glow"
          >
            + Add habit
          </button>
        }
      />
      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <EmptyState
          tone="emerald"
          icon={<RepeatIcon />}
          title="Habits arrive in module 3"
          description="Frequency, streaks, completion heatmap, and gentle nudges — wired to your backend in the next milestone."
        />
      </div>
    </div>
  );
}