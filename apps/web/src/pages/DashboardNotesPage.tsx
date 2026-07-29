import { EmptyState } from '@/components/ui';
import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function NotebookIcon() {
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
      <path d="M4 4h11a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4z" />
      <path d="M4 17h11a3 3 0 0 1 3 3" />
      <path d="M8 8h6M8 12h6" />
    </svg>
  );
}

export function DashboardNotesPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Notes"
        subtitle="Markdown notes, daily journals, and linked thoughts."
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2.5 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5 hover:shadow-glow"
          >
            + New note
          </button>
        }
      />
      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <EmptyState
          tone="amber"
          icon={<NotebookIcon />}
          title="Notes arrive in module 5"
          description="Markdown editor with backlinks, daily journal rollups, full-text search, and AI-assisted summaries."
        />
      </div>
    </div>
  );
}