import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function SunIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

export function DashboardTodayPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Today"
        subtitle="Your schedule, habits, and focus for the day — all in one calm view."
      />
      <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20">
            <SunIcon />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Today view arrives in module 1.2
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Time-blocked schedule, morning intention, evening review, and habit
              check-ins, all stitched into the personal timeline.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}