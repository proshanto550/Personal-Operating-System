import { useEffect, useState } from 'react';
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

      {/* Global search (keyboard shortcut removed per request) */}
      <SearchButton />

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

function SearchButton() {
  // The global ⌘K shortcut was removed per product decision. This is a
  // decorative trigger kept for layout parity (icon + label, no keydown,
  // no palette). Replace with a real search input once the search
  // feature ships.
  return (
    <button
      type="button"
      aria-label="Search"
      className="inline-flex h-10 items-center gap-2 rounded-lg border border-border/60 bg-white/60 px-3 text-sm text-slate-500 transition-colors hover:bg-white hover:text-slate-900 focus-ring dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white"
    >
      <SearchIcon />
      <span className="hidden lg:inline">Search</span>
    </button>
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