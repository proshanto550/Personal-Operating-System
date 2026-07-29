import { EmptyState } from '@/components/ui';
import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function KanbanIcon() {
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
      <rect x="3" y="3" width="6" height="18" rx="1" />
      <rect x="11" y="3" width="6" height="11" rx="1" />
      <rect x="19" y="3" width="2" height="8" rx="1" />
    </svg>
  );
}

export function DashboardProjectsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Projects"
        subtitle="Kanban boards, milestones, and shipping momentum."
        actions={
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2.5 text-sm font-semibold text-white shadow-elevated transition hover:-translate-y-0.5 hover:shadow-glow"
          >
            + New project
          </button>
        }
      />
      <div className="rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <EmptyState
          tone="rose"
          icon={<KanbanIcon />}
          title="Projects arrive in module 6"
          description="Drag-and-drop boards, milestones, dependencies, and burndown charts wired to your repository."
        />
      </div>
    </div>
  );
}