import { cna } from '@/lib/cna';

type Stat = {
  label: string;
  value: string;
  delta: { value: string; positive: boolean };
  icon: React.ReactNode;
  accent: 'brand' | 'emerald' | 'rose' | 'amber' | 'sky';
};

const accentRing: Record<Stat['accent'], string> = {
  brand:
    'ring-brand-100 dark:ring-brand-500/20 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300',
  emerald:
    'ring-emerald-100 dark:ring-emerald-500/20 bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
  rose:
    'ring-rose-100 dark:ring-rose-500/20 bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
  amber:
    'ring-amber-100 dark:ring-amber-500/20 bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
  sky: 'ring-sky-100 dark:ring-sky-500/20 bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300',
};

const STATS: Stat[] = [
  {
    label: 'Daily focus score',
    value: '87',
    delta: { value: '+12%', positive: true },
    accent: 'brand',
    icon: <BoltIcon />,
  },
  {
    label: 'Habits completed',
    value: '6 / 8',
    delta: { value: '+2 vs yesterday', positive: true },
    accent: 'emerald',
    icon: <FlameIcon />,
  },
  {
    label: 'Open tasks',
    value: '12',
    delta: { value: '3 due today', positive: true },
    accent: 'amber',
    icon: <ClipboardIcon />,
  },
  {
    label: 'Monthly runway',
    value: '৳ 84.2k',
    delta: { value: '−4.1%', positive: false },
    accent: 'rose',
    icon: <WalletIcon />,
  },
];

const TODAY = [
  { time: '9:00', title: 'Deep work — Personal OS dashboard', tag: 'Focus', done: true },
  { time: '10:30', title: 'Habit check-in', tag: 'Habit', done: true },
  { time: '12:00', title: 'Team standup', tag: 'Meeting', done: true },
  { time: '15:00', title: 'Review PR #482', tag: 'Code', done: false },
  { time: '18:00', title: 'Yoga — 30 min', tag: 'Health', done: false },
  { time: '21:00', title: 'Plan tomorrow', tag: 'Routine', done: false },
];

const HABITS = [
  { name: 'Read 20 minutes', streak: 7, target: '20m', progress: 14 },
  { name: '10k steps', streak: 4, target: '10k', progress: 6420 },
  { name: 'No socials before 11am', streak: 12, target: 'all day', progress: 1 },
  { name: 'Meditate', streak: 21, target: '10m', progress: 8 },
];

export function DashboardOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Greeting */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Tuesday, July 29
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Good afternoon, Proshanto 👋
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            You\'re 87% of the way to today\'s goals. Three items still need your attention.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white/80 px-3 text-sm font-medium text-slate-700 hover:bg-white focus-ring dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-900">
            <CalendarIcon /> This week
          </button>
          <button className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-600 px-3 text-sm font-medium text-white shadow-glow hover:bg-brand-700 focus-ring">
            <PlusIcon /> New plan
          </button>
        </div>
      </header>

      {/* KPI grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((s) => (
          <div
            key={s.label}
            className="relative overflow-hidden rounded-xl border border-border/60 bg-white/80 p-5 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70"
          >
            <div className="flex items-start justify-between">
              <span
                className={cna(
                  'inline-flex h-10 w-10 items-center justify-center rounded-lg ring-1',
                  accentRing[s.accent],
                )}
              >
                {s.icon}
              </span>
              <span
                className={cna(
                  'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                  s.delta.positive
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
                )}
              >
                {s.delta.value}
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
              {s.value}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {s.label}
            </p>
          </div>
        ))}
      </section>

      {/* Main grid */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Today */}
        <div className="rounded-xl border border-border/60 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70 lg:col-span-2">
          <header className="flex items-center justify-between border-b border-border/60 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Today\u2019s plan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                6 items · 3 completed
              </p>
            </div>
            <button className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
              View all
            </button>
          </header>
          <ol className="divide-y divide-border/60 dark:divide-slate-800">
            {TODAY.map((item) => (
              <li
                key={item.title}
                className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
              >
                <span className="w-14 text-xs font-mono text-slate-500 dark:text-slate-400">
                  {item.time}
                </span>
                <input
                  type="checkbox"
                  defaultChecked={item.done}
                  aria-label={`Mark "${item.title}" as complete`}
                  className="h-4 w-4 rounded border-border text-brand-600 focus-ring dark:border-slate-600 dark:bg-slate-900"
                />
                <span
                  className={cna(
                    'flex-1 text-sm transition-colors',
                    item.done
                      ? 'text-slate-400 line-through dark:text-slate-500'
                      : 'text-slate-900 dark:text-white',
                  )}
                >
                  {item.title}
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {item.tag}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Habits */}
        <div className="rounded-xl border border-border/60 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70">
          <header className="flex items-center justify-between border-b border-border/60 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Habits
            </h2>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              🔥 7 day streak
            </span>
          </header>
          <ul className="divide-y divide-border/60 dark:divide-slate-800">
            {HABITS.map((h) => (
              <li key={h.name} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {h.name}
                  </span>
                  <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {h.progress} / {h.target}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-indigo-500"
                    style={{
                      width:
                        Math.min(
                          100,
                          typeof h.progress === 'number' && typeof h.target === 'string'
                            ? parseFloat(h.target)
                              ? (h.progress / parseFloat(h.target)) * 100
                              : 100
                            : 70,
                        ) + '%',
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <footer className="border-t border-border/60 px-5 py-3 dark:border-slate-800">
            <button className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
              + Add habit
            </button>
          </footer>
        </div>
      </section>
    </div>
  );
}

/* Icons */
function BoltIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z" />
    </svg>
  );
}
function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}
function ClipboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </svg>
  );
}
function WalletIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d="M3 7a2 2 0 0 1 2-2h12l4 4v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M16 12h2" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}