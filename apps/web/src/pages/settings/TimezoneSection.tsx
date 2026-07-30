import { useState } from 'react';
import { SettingsSection } from '@/components/settings';

const TIMEZONES = [
  { id: 'UTC', label: 'UTC — Coordinated Universal Time', offset: 'UTC+0' },
  { id: 'America/New_York', label: 'New York', offset: 'UTC−5' },
  { id: 'America/Los_Angeles', label: 'Los Angeles', offset: 'UTC−8' },
  { id: 'America/Chicago', label: 'Chicago', offset: 'UTC−6' },
  { id: 'America/Sao_Paulo', label: 'São Paulo', offset: 'UTC−3' },
  { id: 'Europe/London', label: 'London', offset: 'UTC+0' },
  { id: 'Europe/Berlin', label: 'Berlin', offset: 'UTC+1' },
  { id: 'Europe/Paris', label: 'Paris', offset: 'UTC+1' },
  { id: 'Asia/Dubai', label: 'Dubai', offset: 'UTC+4' },
  { id: 'Asia/Kolkata', label: 'Kolkata', offset: 'UTC+5:30' },
  { id: 'Asia/Dhaka', label: 'Dhaka', offset: 'UTC+6' },
  { id: 'Asia/Singapore', label: 'Singapore', offset: 'UTC+8' },
  { id: 'Asia/Tokyo', label: 'Tokyo', offset: 'UTC+9' },
  { id: 'Australia/Sydney', label: 'Sydney', offset: 'UTC+10' },
];

/**
 * TimezoneSection — your current timezone + 24h toggle + week start.
 */
export function TimezoneSection() {
  const [tz, setTz] = useState('Asia/Dhaka');
  const [use24h, setUse24h] = useState(false);
  const [weekStart, setWeekStart] = useState<'sun' | 'mon'>('mon');

  const current = TIMEZONES.find((t) => t.id === tz) ?? TIMEZONES[0];

  return (
    <SettingsSection
      id="timezone"
      title="Time & region"
      description="Timezone, time format, and week start for calendars and reminders."
    >
      <div className="space-y-5">
        <div>
          <label
            htmlFor="tz-select"
            className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Timezone
          </label>
          <select
            id="tz-select"
            value={tz}
            onChange={(e) => setTz(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {TIMEZONES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label} ({t.offset})
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Detected:{' '}
            <strong className="text-slate-700 dark:text-slate-300">
              {current?.label ?? 'Auto-detect'}
            </strong>{' '}
            · {current?.offset ?? ''}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Time format
            </p>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setUse24h(false)}
                className={
                  !use24h
                    ? 'rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white shadow-elevated'
                    : 'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }
              >
                12-hour
              </button>
              <button
                type="button"
                onClick={() => setUse24h(true)}
                className={
                  use24h
                    ? 'rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white shadow-elevated'
                    : 'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }
              >
                24-hour
              </button>
            </div>
          </div>

          <div>
            <p className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Week starts on
            </p>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setWeekStart('sun')}
                className={
                  weekStart === 'sun'
                    ? 'rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white shadow-elevated'
                    : 'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }
              >
                Sunday
              </button>
              <button
                type="button"
                onClick={() => setWeekStart('mon')}
                className={
                  weekStart === 'mon'
                    ? 'rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white shadow-elevated'
                    : 'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }
              >
                Monday
              </button>
            </div>
          </div>
        </div>
      </div>
    </SettingsSection>
  );
}
