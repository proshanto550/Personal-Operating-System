import { EmptyState } from '@/components/ui';
import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function CalendarIcon() {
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
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

export function DashboardCalendarPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Calendar"
        subtitle="Events, focus blocks, and the week at a glance."
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2.5 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5 hover:shadow-glow"
          >
            + New event
          </button>
        }
      />
      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <EmptyState
          tone="sky"
          icon={<CalendarIcon />}
          title="Calendar arrives in module 4"
          description="Day, week, and month views with focus blocks, deadlines, and two-way sync to your primary calendar provider."
        />
      </div>
    </div>
  );
}