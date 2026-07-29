import { EmptyState } from '@/components/ui';
import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function WalletIcon() {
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
      <path d="M3 7a2 2 0 0 1 2-2h14v4" />
      <path d="M3 7v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9H5a2 2 0 0 1-2-2z" />
      <circle cx="16" cy="14" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function DashboardFinancePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Finance"
        subtitle="Budgets, expenses, savings goals, and net worth over time."
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2.5 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5 hover:shadow-glow"
          >
            + Log expense
          </button>
        }
      />
      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <EmptyState
          tone="emerald"
          icon={<WalletIcon />}
          title="Finance arrives in module 7"
          description="Envelopes, recurring expenses, net-worth snapshots, and private-by-default account aggregation."
        />
      </div>
    </div>
  );
}