import { NavLink, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { cna } from '@/lib/cna';
import { useDashboard } from './DashboardContext';

type NavItem = {
  to: string;
  label: string;
  icon: ReactNode;
  badge?: string;
  end?: boolean;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { to: '/dashboard', label: 'Home', end: true, icon: <HomeIcon /> },
      { to: '/dashboard/today', label: 'Today', icon: <TodayIcon /> },
      { to: '/dashboard/inbox', label: 'Inbox', badge: '3', icon: <InboxIcon /> },
    ],
  },
  {
    title: 'Modules',
    items: [
      { to: '/dashboard/goals', label: 'Goals & OKRs', icon: <TargetIcon /> },
      { to: '/dashboard/habits', label: 'Habits', badge: '🔥 7', icon: <HabitIcon /> },
      { to: '/dashboard/calendar', label: 'Calendar', icon: <CalendarIcon /> },
      { to: '/dashboard/tasks', label: 'Tasks', badge: '12', icon: <TaskIcon /> },
      { to: '/dashboard/notes', label: 'Notes', icon: <NoteIcon /> },
      { to: '/dashboard/finance', label: 'Finance', icon: <WalletIcon /> },
    ],
  },
  {
    title: 'Workspace',
    items: [
      { to: '/dashboard/projects', label: 'Projects', icon: <FolderIcon /> },
      { to: '/dashboard/team', label: 'Team', icon: <UsersIcon /> },
      { to: '/dashboard/reports', label: 'Reports', icon: <ChartIcon /> },
    ],
  },
];

const FOOTER: NavItem[] = [
  { to: '/dashboard/settings', label: 'Settings', icon: <GearIcon /> },
  { to: '/dashboard/help', label: 'Help & Support', icon: <HelpIcon /> },
];

export function Sidebar() {
  const { collapsed, toggleCollapsed, mobileOpen, setMobileOpen, isMobile } =
    useDashboard();
  const location = useLocation();

  // On mobile the sidebar is a sliding drawer; on desktop it's an inline rail.
  const drawer = isMobile;

  return (
    <>
      {/* Mobile backdrop */}
      {drawer && mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        aria-label="Primary navigation"
        data-collapsed={collapsed ? 'true' : 'false'}
        className={cna(
          'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border/60 bg-white/85 backdrop-blur-xl transition-[transform,width] duration-200 ease-out',
          'dark:border-slate-800 dark:bg-slate-950/85',
          drawer
            ? cna(
                'w-72 transform shadow-2xl',
                mobileOpen ? 'translate-x-0' : '-translate-x-full',
              )
            : cna(collapsed ? 'w-[72px]' : 'w-64'),
        )}
      >
        {/* Brand */}
        <div
          className={cna(
            'flex h-16 shrink-0 items-center border-b border-border/60 dark:border-slate-800',
            collapsed && !drawer ? 'justify-center px-2' : 'justify-between px-4',
          )}
        >
          <BrandMark collapsed={collapsed && !drawer} />

          {!drawer && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cna(
                'inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors',
                'hover:bg-slate-100 hover:text-slate-900 focus-ring',
                'dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white',
                collapsed && 'absolute -right-3 top-6 hidden border border-border bg-white shadow-sm lg:inline-flex dark:border-slate-700 dark:bg-slate-900',
              )}
            >
              {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            </button>
          )}

          {drawer && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 focus-ring dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        {/* Primary nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-4">
          {GROUPS.map((group) => (
            <div key={group.title} className={cna('mb-5', collapsed && !drawer && 'mb-3')}>
              {(!collapsed || drawer) && (
                <h3 className="mb-2 px-3 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.title}
                </h3>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <SidebarLink
                      item={item}
                      collapsed={collapsed && !drawer}
                      active={
                        item.end
                          ? location.pathname === item.to
                          : location.pathname.startsWith(item.to)
                      }
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-border/60 px-2 py-3 dark:border-slate-800">
          <ul className="space-y-1">
            {FOOTER.map((item) => (
              <li key={item.to}>
                <SidebarLink
                  item={item}
                  collapsed={collapsed && !drawer}
                  active={location.pathname.startsWith(item.to)}
                />
              </li>
            ))}
          </ul>

          {/* Upgrade card */}
          {(!collapsed || drawer) && (
            <div className="mt-4 mx-1 rounded-xl border border-border/60 bg-gradient-to-br from-brand-50 via-white to-indigo-50/60 p-3 dark:border-slate-800 dark:from-brand-950/30 dark:via-slate-900 dark:to-indigo-950/30">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Unlock Personal Pro
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                AI planning, unlimited habits, and deep insights.
              </p>
              <button
                type="button"
                className="mt-2 inline-flex h-7 w-full items-center justify-center rounded-md bg-brand-600 px-2 text-xs font-medium text-white shadow-sm transition hover:bg-brand-700"
              >
                Upgrade
              </button>
            </div>
          )}

          {/* User pill */}
          <div
            className={cna(
              'mt-3 flex items-center gap-2 rounded-lg p-2 text-left',
              collapsed && !drawer ? 'justify-center' : '',
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-xs font-semibold text-white">
              PG
            </span>
            {(!collapsed || drawer) && (
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                  Proshanto Das
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  Free plan
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

function SidebarLink({
  item,
  collapsed,
  active,
}: {
  item: NavItem;
  collapsed: boolean;
  active: boolean;
}) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      title={collapsed ? item.label : undefined}
      className={cna(
        'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all',
        active
          ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white',
        collapsed && 'justify-center px-0',
      )}
    >
      <span
        aria-hidden
        className={cna(
          'inline-flex h-5 w-5 shrink-0 items-center justify-center transition-colors',
          active
            ? 'text-brand-600 dark:text-brand-400'
            : 'text-slate-500 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200',
        )}
      >
        {item.icon}
      </span>

      {!collapsed && (
        <>
          <span className="truncate">{item.label}</span>
          {item.badge && (
            <span
              className={cna(
                'ml-auto inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-semibold',
                active
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
              )}
            >
              {item.badge}
            </span>
          )}
        </>
      )}

      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-brand-600 dark:bg-brand-400"
        />
      )}
    </NavLink>
  );
}

function BrandMark({ collapsed }: { collapsed: boolean }) {
  return (
    <NavLink
      to="/dashboard"
      className={cna('flex items-center gap-2', collapsed && 'justify-center')}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 via-brand-600 to-indigo-600 text-white shadow-glow">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M22 12h-3M5 12H2M19.07 4.93l-2.12 2.12M7.05 16.95l-2.12 2.12M19.07 19.07l-2.12-2.12M7.05 7.05L4.93 4.93" />
        </svg>
      </span>
      {!collapsed && (
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            Personal OS
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Workspace
          </span>
        </span>
      )}
    </NavLink>
  );
}

/* -------------------- Icons (inline SVG, 20px) -------------------- */
function stroke(d: string) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      {d.split('|').map((seg, i) => (
        <path key={i} d={seg} />
      ))}
    </svg>
  );
}
function HomeIcon() {
  return stroke('M3 11.5 12 4l9 7.5|M5 10v10h14V10');
}
function TodayIcon() {
  return stroke('M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83');
}
function InboxIcon() {
  return stroke('M22 12h-6l-2 3h-4l-2-3H2|M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z');
}
function TargetIcon() {
  return stroke('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z|M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z');
}
function HabitIcon() {
  return stroke('M12 2C7 2 3 6 3 11c0 3 1 4 3 6l2 2 4-4-2-2 4-4-2-2z|M14 14l3 3');
}
function CalendarIcon() {
  return stroke('M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z|M3 10h18|M8 2v4M16 2v4');
}
function TaskIcon() {
  return stroke('M9 11l3 3L22 4|M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11');
}
function NoteIcon() {
  return stroke('M4 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4z|M8 9h8M8 13h6M8 17h4');
}
function WalletIcon() {
  return stroke('M3 7a2 2 0 0 1 2-2h12l4 4v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z|M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2|M16 12h2');
}
function FolderIcon() {
  return stroke('M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z');
}
function UsersIcon() {
  return stroke('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M22 21v-2a4 4 0 0 0-3-3.87|M16 3.13a4 4 0 0 1 0 7.75');
}
function ChartIcon() {
  return stroke('M3 3v18h18|M7 15l3-3 3 3 5-5');
}
function GearIcon() {
  return stroke('M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z');
}
function HelpIcon() {
  return stroke('M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z|M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3|M12 17h.01');
}
function ChevronLeftIcon() {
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
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}
function ChevronRightIcon() {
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
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
function CloseIcon() {
  return (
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
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}