import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useLogout } from '@/modules/auth/useAuth';
import { cna } from '@/lib/cna';
import { Popover } from './Popover';

export function ProfileMenu() {
  const { theme, toggle } = useTheme();
  const logout = useLogout();
  const navigate = useNavigate();
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const handleSignOut = () => {
    setSignOutError(null);
    logout.mutate(undefined, {
      onSuccess: () => {
        navigate('/login', { replace: true });
      },
      onError: (err) => {
        // Even if the server call failed, the local tokens were cleared
        // by `logout()`. Send the user to /login so the dashboard is
        // not stuck in a half-authenticated state.
        // eslint-disable-next-line no-console
        console.warn('[logout] server revoke failed', err);
        navigate('/login', { replace: true });
      },
    });
  };

  return (
    <Popover
      align="end"
      panelClassName="w-72"
      trigger={
        <button
          type="button"
          aria-label="Open profile menu"
          className="group flex items-center gap-2 rounded-lg border border-border/60 bg-white/70 py-1.5 pl-1.5 pr-2 text-sm font-medium text-slate-700 transition-colors hover:bg-white focus-ring dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-xs font-semibold text-white">
            PG
            <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
          </span>
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span className="text-[13px] font-medium text-slate-900 dark:text-white">
              Proshanto
            </span>
            <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
              Free plan
            </span>
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="hidden h-4 w-4 text-slate-400 transition-transform group-aria-expanded:rotate-180 sm:block"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      }
    >
      <header className="flex items-center gap-3 border-b border-border/60 px-4 py-3 dark:border-slate-800">
        <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-sm font-semibold text-white">
          PG
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
            Proshanto Das
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            proshantodas550@gmail.com
          </p>
        </div>
      </header>

      <div className="border-b border-border/60 px-2 py-2 dark:border-slate-800">
        <button
          type="button"
          className="group flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <span className="inline-flex items-center gap-2.5">
            <SparklesIcon /> Appearance
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggle();
            }}
            className={cna(
              'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
              theme === 'dark' ? 'bg-brand-600' : 'bg-slate-300',
            )}
            aria-label="Toggle dark mode"
          >
            <span
              className={cna(
                'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
                theme === 'dark' ? 'translate-x-4' : 'translate-x-0.5',
              )}
            />
          </button>
        </button>
      </div>

      <div className="py-1.5">
        {[
          { to: '/dashboard/profile', label: 'Profile', icon: <UserIcon /> },
          { to: '/dashboard/settings', label: 'Workspace settings', icon: <GearIcon /> },
          { to: '/dashboard/billing', label: 'Billing & plans', icon: <CardIcon /> },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <span className="text-slate-500 dark:text-slate-400">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </div>

      <div className="border-t border-border/60 py-1.5 dark:border-slate-800">
        <button
          type="button"
          onClick={handleSignOut}
          disabled={logout.isPending}
          className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:text-rose-400 dark:hover:bg-rose-500/10"
        >
          <LogoutIcon />
          {logout.isPending ? 'Signing out…' : 'Sign out'}
        </button>
      </div>

      {signOutError ? (
        <p
          role="alert"
          className="border-t border-border/60 px-4 py-2 text-xs text-rose-600 dark:border-slate-800 dark:text-rose-400"
        >
          {signOutError}
        </p>
      ) : null}
    </Popover>
  );
}

function SparklesIcon() {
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
      <path d="M12 2v6M12 16v6M4.93 4.93l4.24 4.24M14.83 14.83l4.24 4.24M2 12h6M16 12h6M4.93 19.07l4.24-4.24M14.83 9.17l4.24-4.24" />
    </svg>
  );
}
function UserIcon() {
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
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function GearIcon() {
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
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}
function CardIcon() {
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
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  );
}
function LogoutIcon() {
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
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </svg>
  );
}