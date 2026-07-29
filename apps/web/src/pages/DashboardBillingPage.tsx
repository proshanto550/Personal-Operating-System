import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function CardIcon() {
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
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  );
}

export function DashboardBillingPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Billing & plans"
        subtitle="Your subscription, invoices, and payment methods."
      />
      <div className="rounded-2xl border border-border/60 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20">
            <CardIcon />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Billing arrives in module 2.9
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Plan comparison, upgrade flow, payment methods, and invoice history
              — wired to the billing provider once Pro launches.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}