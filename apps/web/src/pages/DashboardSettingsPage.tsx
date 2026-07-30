import { useEffect, useMemo, useState } from 'react';
import { DashboardPageHeader } from './DashboardPageHeader';
import {
  SettingsTabs,
  type SettingsTab,
} from '@/components/settings';
import {
  ProfileSection,
  ThemeSection,
  LanguageSection,
  TimezoneSection,
  PasswordSection,
  NotificationsSection,
  PrivacySection,
  ConnectedAccountsSection,
  DeleteAccountSection,
} from './settings';
import { cna } from '@/lib/cna';

// Inline minimal icons — same style as the rest of the dashboard.
function IconProfile() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}
function IconTheme() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18" />
    </svg>
  );
}
function IconLanguage() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18" /><path d="M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}
function IconTimezone() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
    </svg>
  );
}
function IconPassword() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V8a5 5 0 0 1 10 0v3" />
    </svg>
  );
}
function IconBell() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10 21a2 2 0 0 0 4 0" />
    </svg>
  );
}
function IconShield() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6Z" /><path d="m9 12 2 2 4-4" />
    </svg>
  );
}
function IconLink() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
    </svg>
  );
}
function IconTrash() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    </svg>
  );
}

const TABS: SettingsTab[] = [
  { id: 'profile', label: 'Profile', icon: <IconProfile /> },
  { id: 'theme', label: 'Theme', icon: <IconTheme /> },
  { id: 'language', label: 'Language', icon: <IconLanguage /> },
  { id: 'timezone', label: 'Time & region', icon: <IconTimezone /> },
  { id: 'password', label: 'Password', icon: <IconPassword /> },
  { id: 'notifications', label: 'Notifications', icon: <IconBell /> },
  { id: 'privacy', label: 'Privacy', icon: <IconShield /> },
  { id: 'connected', label: 'Connected accounts', icon: <IconLink /> },
  { id: 'delete', label: 'Delete account', icon: <IconTrash />, danger: true },
];

/**
 * DashboardSettingsPage — composed of 9 sections, navigable via sticky
 * vertical sidebar on desktop and a horizontal scrollable tab strip on
 * mobile. The active tab is mirrored into the URL hash so links are
 * shareable and the back button works.
 */
export function DashboardSettingsPage() {
  const [active, setActive] = useState<string>(
    () => window.location.hash.replace('#', '') || 'profile',
  );

  useEffect(() => {
    const onHash = () => {
      const next = window.location.hash.replace('#', '');
      if (next && TABS.some((t) => t.id === next)) setActive(next);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const onChange = (id: string) => {
    setActive(id);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${id}`);
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const sections = useMemo(
    () => ({
      profile: <ProfileSection />,
      theme: <ThemeSection />,
      language: <LanguageSection />,
      timezone: <TimezoneSection />,
      password: <PasswordSection />,
      notifications: <NotificationsSection />,
      privacy: <PrivacySection />,
      connected: <ConnectedAccountsSection />,
      delete: <DeleteAccountSection />,
    }),
    [],
  );

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Settings"
        subtitle="Profile, account, security, notifications, and integrations."
      />

      {/* Mobile tab strip */}
      <div className="lg:hidden">
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200/70 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange(t.id)}
              className={cna(
                'shrink-0 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition',
                active === t.id
                  ? t.danger
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                    : 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-8">
        <SettingsTabs tabs={TABS} active={active} onChange={onChange} />
        <div className="min-w-0 flex-1 space-y-6">
          {sections.profile}
          {sections.theme}
          {sections.language}
          {sections.timezone}
          {sections.password}
          {sections.notifications}
          {sections.privacy}
          {sections.connected}
          {sections.delete}
        </div>
      </div>
    </div>
  );
}