import { Outlet } from 'react-router-dom';
import { useDashboard } from './DashboardContext';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';

/**
 * DashboardLayout — app shell for authenticated routes.
 *
 * On desktop: collapsible rail (256px / 72px), offset via `lg:pl-*`.
 * On mobile: drawer; main content never offsets.
 */
export function DashboardLayout() {
  const { collapsed, isMobile } = useDashboard();

  return (
    <div className="min-h-full bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      <Sidebar />
      <div
        className={
          // On desktop, reserve space for the inline sidebar.
          isMobile ? '' : collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
        }
      >
        <TopNavbar />
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}