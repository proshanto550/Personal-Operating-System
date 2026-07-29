import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function UsersIcon() {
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
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

export function DashboardTeamPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Team"
        subtitle="Shared workspaces, roles, and invitations."
      />
      <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/20">
            <UsersIcon />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Team workspaces arrive in module 2.5
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Personal OS is personal first; lightweight shared workspaces will be
              added once the solo experience feels complete.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}