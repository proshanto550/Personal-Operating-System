import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function CheckIcon() {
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
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}

export function DashboardTasksPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Tasks"
        subtitle="Everything you need to do — sorted by what matters now."
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2.5 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5 hover:shadow-glow"
          >
            + New task
          </button>
        }
      />
      <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20">
            <CheckIcon />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Tasks arrive in module 1.4
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Inbox-to-task pipeline, priorities, due dates, projects, and a calm
              "next 3 things" surface each morning.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}