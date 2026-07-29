import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cna } from '@/lib/cna';
import { useDashboard } from './DashboardContext';
import { NotificationPanel } from './NotificationPanel';
import { ProfileMenu } from './ProfileMenu';

const BREADCRUMB_LABELS: Record<string, string> = {
  '/dashboard': 'Home',
  '/dashboard/today': 'Today',
  '/dashboard/inbox': 'Inbox',
  '/dashboard/goals': 'Goals & OKRs',
  '/dashboard/habits': 'Habits',
  '/dashboard/calendar': 'Calendar',
  '/dashboard/tasks': 'Tasks',
  '/dashboard/notes': 'Notes',
  '/dashboard/finance': 'Finance',
  '/dashboard/projects': 'Projects',
  '/dashboard/team': 'Team',
  '/dashboard/reports': 'Reports',
  '/dashboard/settings': 'Settings',
  '/dashboard/help': 'Help & Support',
  '/dashboard/profile': 'Profile',
  '/dashboard/billing': 'Billing',
  '/dashboard/keyboard': 'Keyboard shortcuts',
};

export function TopNavbar() {
  const { toggleCollapsed, setMobileOpen, isMobile } = useDashboard();
  const location = useLocation();
  const trail = buildTrail(location.pathname);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cna(
        'sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border/60 bg-white/70 px-4 backdrop-blur-xl transition-shadow sm:gap-3 sm:px-6',
        scrolled && 'shadow-sm',
        'dark:border-slate-800 dark:bg-slate-950/70',
      )}
    >
      {/* Sidebar toggle */}
      <button
        type="button"
        onClick={() => (isMobile ? setMobileOpen(true) : toggleCollapsed())}
        aria-label={isMobile ? 'Open sidebar' : 'Toggle sidebar'}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-ring dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
        <Link
          to="/dashboard"
          className="font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          Workspace
        </Link>
        {trail.map((seg, i) => {
          const isLast = i === trail.length - 1;
          return (
            <span key={seg.path} className="flex items-center gap-1.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
              {isLast ? (
                <span className="truncate font-semibold text-slate-900 dark:text-white">
                  {seg.label}
                </span>
              ) : (
                <Link
                  to={seg.path}
                  className="truncate text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  {seg.label}
                </Link>
              )}
            </span>
          );
        })}
      </nav>

      <div className="flex-1" />

      {/* Global search */}
      <SearchBox />

      {/* Quick add */}
      <button
        type="button"
        className="hidden h-10 items-center gap-2 rounded-lg bg-brand-600 px-3 text-sm font-medium text-white shadow-glow transition-colors hover:bg-brand-700 focus-ring active:scale-[0.99] md:inline-flex"
      >
        <PlusIcon /> New
      </button>

      {/* Notifications */}
      <NotificationPanel />

      {/* Profile */}
      <ProfileMenu />
    </header>
  );
}

function SearchBox() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <div ref={wrapRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border/60 bg-white/60 px-3 text-sm text-slate-500 transition-colors hover:bg-white hover:text-slate-900 focus-ring dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white"
        >
          <SearchIcon />
          <span className="hidden lg:inline">Search…</span>
          <kbd className="hidden rounded border border-border bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 lg:inline">
            ⌘K
          </kbd>
        </button>
      </div>

      {open && (
        <SearchPalette
          onClose={() => {
            setOpen(false);
            wrapRef.current?.querySelector('input')?.focus();
          }}
        />
      )}
    </>
  );
}

function SearchPalette({ onClose }: { onClose: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-4 backdrop-blur-sm sm:items-start"
      onClick={onClose}
    >
      <div
        className="mt-20 w-full max-w-xl overflow-hidden rounded-xl border border-border/60 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-border/60 px-3 py-3 dark:border-slate-800">
          <SearchIcon />
          <input
            ref={inputRef}
            type="search"
            placeholder="Search anything — habits, tasks, notes…"
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <kbd className="rounded border border-border bg-white px-1.5 py-0.5 text-[10px] text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            ESC
          </kbd>
        </div>
        <div className="grid gap-4 p-4 sm:grid-cols-2">
          <SuggestionGroup
            title="Jump to"
            items={[
              { label: 'Today\u2019s plan', to: '/dashboard/today' },
              { label: 'Inbox', to: '/dashboard/inbox' },
              { label: 'Tasks', to: '/dashboard/tasks' },
            ]}
            onSelect={onClose}
          />
          <SuggestionGroup
            title="Quick actions"
            items={[
              { label: '+ New task', to: '/dashboard/tasks' },
              { label: '+ Log habit', to: '/dashboard/habits' },
              { label: '+ New note', to: '/dashboard/notes' },
            ]}
            onSelect={onClose}
          />
        </div>
      </div>
    </div>
  );
}

function SuggestionGroup({
  title,
  items,
  onSelect,
}: {
  title: string;
  items: { label: string; to: string }[];
  onSelect: () => void;
}) {
  return (
    <section>
      <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {title}
      </h3>
      <ul className="space-y-0.5">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              to={item.to}
              onClick={onSelect}
              className="flex items-center rounded-md px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function buildTrail(pathname: string): { label: string; path: string }[] {
  const segs = pathname.split('/').filter(Boolean);
  let acc = '';
  const out: { label: string; path: string }[] = [];
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i]!;
    acc += `/${seg}`;
    if (acc === pathname) {
      const label =
        BREADCRUMB_LABELS[acc] ??
        seg.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      out.push({ label, path: acc });
    }
  }
  // Fallback: at least the leaf
  if (out.length === 0) {
    const label = BREADCRUMB_LABELS[pathname] ?? 'Home';
    out.push({ label, path: pathname });
  }
  return out;
}

function PlusIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-slate-400"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}