import { EmptyState } from '@/components/ui';
import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function TargetIcon() {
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
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function DashboardGoalsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Goals & OKRs"
        subtitle="Set quarterly objectives, weekly key results, and track meaningful progress."
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2.5 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5 hover:shadow-glow"
          >
            + New goal
          </button>
        }
      />
      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <EmptyState
          tone="brand"
          icon={<TargetIcon />}
          title="Goals arrive in module 2"
          description="Quarterly objectives, key results, progress rollups, and weekly check-ins. The data model and repository layer are scaffolded — UI is coming soon."
        />
      </div>
    </div>
  );
}