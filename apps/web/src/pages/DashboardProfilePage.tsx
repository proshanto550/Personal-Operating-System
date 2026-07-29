import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function UserIcon() {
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
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export function DashboardProfilePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Profile"
        subtitle="Name, avatar, timezone, and identity preferences."
      />
      <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/20">
            <UserIcon />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Profile editor arrives in module 1.7
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Display name, avatar, timezone, week start, and locale — all kept in
              sync across devices.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}