import { EmptyState } from '@/components/ui';
import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function LifebuoyIcon() {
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
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="4" />
      <path d="M4.93 4.93l4.24 4.24M14.83 14.83l4.24 4.24M14.83 9.17l4.24-4.24M4.93 19.07l4.24-4.24" />
    </svg>
  );
}

export function DashboardHelpPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Help & support"
        subtitle="Guides, shortcuts, and a way to reach the team."
      />
      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <EmptyState
          tone="brand"
          icon={<LifebuoyIcon />}
          title="Help center arrives in module 9"
          description="Searchable docs, in-product tours, keyboard cheatsheet, and a direct line to the team. For now, keyboard ⌘K opens global search."
        />
      </div>
    </div>
  );
}