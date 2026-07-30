import { cna } from '@/lib/cna';

export type SettingsTab = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
};

type SettingsTabsProps = {
  tabs: SettingsTab[];
  active: string;
  onChange: (id: string) => void;
};

/**
 * SettingsTabs — vertical nav shown on the left of the Settings page.
 * Sticky on desktop, horizontal scroll on mobile (handled by the page).
 */
export function SettingsTabs({ tabs, active, onChange }: SettingsTabsProps) {
  return (
    <nav
      aria-label="Settings sections"
      className="sticky top-24 hidden w-60 shrink-0 lg:block"
    >
      <ul className="space-y-1">
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          return (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => onChange(tab.id)}
                aria-current={isActive ? 'true' : undefined}
                className={cna(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  isActive
                    ? tab.danger
                      ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
                      : 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60',
                )}
              >
                {tab.icon && (
                  <span
                    className={cna(
                      'inline-flex h-5 w-5 items-center justify-center',
                      isActive && !tab.danger
                        ? 'text-brand-600 dark:text-brand-400'
                        : isActive && tab.danger
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-400',
                    )}
                  >
                    {tab.icon}
                  </span>
                )}
                {tab.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
