import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function InboxIcon() {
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
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z" />
    </svg>
  );
}

export function DashboardInboxPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Inbox"
        subtitle="A single place for everything that hasn't been triaged yet."
      />
      <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20">
            <InboxIcon />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Unified inbox arrives in module 1.3
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Pulls email, mentions, comments, and manual captures into one stream
              you can triage once a day.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}