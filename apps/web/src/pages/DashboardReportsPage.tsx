import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function ChartIcon() {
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
      <path d="M3 3v18h18" />
      <path d="M7 15l3-3 3 3 5-5" />
    </svg>
  );
}

export function DashboardReportsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Reports"
        subtitle="Trends, weekly reviews, and quarterly reflections."
      />
      <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20">
            <ChartIcon />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Reports arrive in module 1.9
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Auto-generated weekly and monthly reviews across focus, habits,
              tasks, finance, and health — exportable as PDF or markdown.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}