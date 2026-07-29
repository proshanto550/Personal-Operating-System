import { DashboardPageHeader } from '@/pages/DashboardPageHeader';

function KbdIcon() {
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
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h12" />
    </svg>
  );
}

const SHORTCUTS: { keys: string; description: string }[] = [
  { keys: '⌘ K', description: 'Open global search palette' },
  { keys: 'g h', description: 'Go to dashboard home' },
  { keys: 'g t', description: 'Go to today' },
  { keys: 'g i', description: 'Go to inbox' },
  { keys: 'g s', description: 'Go to settings' },
  { keys: 'n', description: 'Create a new task' },
  { keys: '?', description: 'Open this shortcut sheet' },
  { keys: 'Esc', description: 'Close any open popover or palette' },
];

export function DashboardKeyboardPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Keyboard shortcuts"
        subtitle="Move quickly without leaving the keyboard."
      />
      <div className="rounded-2xl border border-border/60 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-border/60 px-5 py-4 dark:border-slate-800">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/20">
            <KbdIcon />
          </span>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Pro tip — press{' '}
            <kbd className="rounded border border-border bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              ?
            </kbd>{' '}
            from anywhere to open this list.
          </p>
        </div>
        <ul className="divide-y divide-border/60 dark:divide-slate-800">
          {SHORTCUTS.map((s) => (
            <li
              key={s.keys}
              className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
            >
              <span className="text-slate-700 dark:text-slate-300">
                {s.description}
              </span>
              <kbd className="rounded-md border border-border bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                {s.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}