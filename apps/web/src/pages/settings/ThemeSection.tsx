import { useState } from 'react';
import { SettingsSection } from '@/components/settings';
import { cna } from '@/lib/cna';

type Theme = 'light' | 'dark' | 'system';
type Accent = 'brand' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'violet';

const ACCENTS: { id: Accent; label: string; preview: string }[] = [
  { id: 'brand', label: 'Brand', preview: 'bg-gradient-to-br from-brand-500 to-indigo-700' },
  { id: 'indigo', label: 'Indigo', preview: 'bg-gradient-to-br from-indigo-500 to-blue-700' },
  { id: 'emerald', label: 'Emerald', preview: 'bg-gradient-to-br from-emerald-500 to-teal-700' },
  { id: 'amber', label: 'Amber', preview: 'bg-gradient-to-br from-amber-500 to-orange-700' },
  { id: 'rose', label: 'Rose', preview: 'bg-gradient-to-br from-rose-500 to-pink-700' },
  { id: 'violet', label: 'Violet', preview: 'bg-gradient-to-br from-violet-500 to-purple-700' },
];

/**
 * ThemeSection — appearance controls: theme mode + accent color + density.
 * Theme choice is local-state; wiring to a global theme provider is left
 * to whoever wires the dashboard shell.
 */
export function ThemeSection() {
  const [theme, setTheme] = useState<Theme>('system');
  const [accent, setAccent] = useState<Accent>('brand');
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');

  return (
    <SettingsSection
      id="theme"
      title="Theme"
      description="Customize how the dashboard looks. Changes apply instantly."
    >
      <div className="space-y-6">
        <div>
          <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            Mode
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <ThemeOption
              label="Light"
              active={theme === 'light'}
              onClick={() => setTheme('light')}
              preview="bg-white border-slate-200"
            />
            <ThemeOption
              label="Dark"
              active={theme === 'dark'}
              onClick={() => setTheme('dark')}
              preview="bg-slate-900 border-slate-700"
            />
            <ThemeOption
              label="System"
              active={theme === 'system'}
              onClick={() => setTheme('system')}
              preview="bg-gradient-to-r from-white to-slate-900 border-slate-300"
            />
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            Accent color
          </p>
          <div className="flex flex-wrap gap-3">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAccent(a.id)}
                aria-label={a.label}
                aria-pressed={accent === a.id}
                className={cna(
                  'group relative h-12 w-12 rounded-full shadow-elevated transition',
                  a.preview,
                  accent === a.id
                    ? 'ring-2 ring-offset-2 ring-brand-500 dark:ring-offset-slate-900'
                    : 'hover:scale-105',
                )}
              >
                {accent === a.id && (
                  <span className="absolute inset-0 flex items-center justify-center text-white">
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            Density
          </p>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            {(['comfortable', 'compact'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDensity(d)}
                className={cna(
                  'rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition',
                  density === d
                    ? 'bg-brand-600 text-white shadow-elevated'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>
    </SettingsSection>
  );
}

type ThemeOptionProps = {
  label: string;
  active: boolean;
  onClick: () => void;
  preview: string;
};

function ThemeOption({ label, active, onClick, preview }: ThemeOptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cna(
        'group relative overflow-hidden rounded-xl border-2 p-1 transition',
        active
          ? 'border-brand-500 ring-2 ring-brand-500/30'
          : 'border-slate-200 hover:border-slate-300 dark:border-slate-700',
      )}
    >
      <div className={cna('h-16 w-full rounded-lg border', preview)} aria-hidden />
      <p className="mt-2 text-center text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </p>
    </button>
  );
}
