import { useState } from 'react';
import { SettingsSection, Toggle } from '@/components/settings';

type ChannelMap = { email: boolean; push: boolean; inApp: boolean };
type Prefs = {
  tasks: ChannelMap;
  habits: ChannelMap;
  goals: ChannelMap;
  finance: ChannelMap;
  mentions: ChannelMap;
  weeklyDigest: ChannelMap;
  productUpdates: ChannelMap;
};

const DEFAULT: Prefs = {
  tasks: { email: true, push: true, inApp: true },
  habits: { email: false, push: true, inApp: true },
  goals: { email: true, push: false, inApp: true },
  finance: { email: true, push: false, inApp: false },
  mentions: { email: true, push: true, inApp: true },
  weeklyDigest: { email: true, push: false, inApp: false },
  productUpdates: { email: false, push: false, inApp: false },
};

const ROWS: { key: keyof Prefs; label: string; description: string }[] = [
  { key: 'tasks', label: 'Tasks', description: 'Reminders, due dates, and completions.' },
  { key: 'habits', label: 'Habits', description: 'Daily streaks and check-in nudges.' },
  { key: 'goals', label: 'Goals', description: 'Milestones and goal-deadline alerts.' },
  { key: 'finance', label: 'Finance', description: 'Budget limits and bill reminders.' },
  { key: 'mentions', label: 'Mentions', description: 'When someone mentions @you.' },
  { key: 'weeklyDigest', label: 'Weekly digest', description: 'Sunday summary of your week.' },
  { key: 'productUpdates', label: 'Product updates', description: 'New features and changelog.' },
];

const CHANNELS: { key: keyof ChannelMap; label: string }[] = [
  { key: 'inApp', label: 'In-app' },
  { key: 'email', label: 'Email' },
  { key: 'push', label: 'Push' },
];

/**
 * NotificationsSection — channel × event grid.
 */
export function NotificationsSection() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT);
  const [quietStart, setQuietStart] = useState('22:00');
  const [quietEnd, setQuietEnd] = useState('07:00');

  const setCell = (row: keyof Prefs, ch: keyof ChannelMap, v: boolean) => {
    setPrefs((p) => ({ ...p, [row]: { ...p[row], [ch]: v } }));
  };

  return (
    <SettingsSection
      id="notifications"
      title="Notifications"
      description="Pick what reaches you, and where. Quiet hours mute non-urgent alerts."
    >
      <div className="space-y-6">
        <div className="overflow-x-auto rounded-xl border border-slate-200/70 dark:border-slate-800">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Event</th>
                {CHANNELS.map((c) => (
                  <th key={c.key} className="px-4 py-3 text-center">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {ROWS.map((r) => (
                <tr key={r.key}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900 dark:text-white">{r.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {r.description}
                    </p>
                  </td>
                  {CHANNELS.map((c) => (
                    <td key={c.key} className="px-4 py-3 text-center">
                      <div className="flex justify-center">
                        <Toggle
                          checked={prefs[r.key][c.key]}
                          onChange={(v) => setCell(r.key, c.key, v)}
                          size="sm"
                          label={`${r.label} ${c.label}`}
                        />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="quiet-start"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Quiet hours start
            </label>
            <input
              id="quiet-start"
              type="time"
              value={quietStart}
              onChange={(e) => setQuietStart(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label
              htmlFor="quiet-end"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Quiet hours end
            </label>
            <input
              id="quiet-end"
              type="time"
              value={quietEnd}
              onChange={(e) => setQuietEnd(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      </div>
    </SettingsSection>
  );
}
