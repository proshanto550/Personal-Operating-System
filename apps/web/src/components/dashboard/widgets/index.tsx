import type { ReactNode } from 'react';
import { cna } from '@/lib/cna';

type WidgetCardProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Shared shell for dashboard overview widgets (Prompt 9). */
export function WidgetCard({ title, subtitle, action, children, className }: WidgetCardProps) {
  return (
    <section
      className={cna(
        'rounded-xl border border-border/60 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/70',
        className,
      )}
    >
      <header className="flex items-center justify-between gap-2 border-b border-border/60 px-5 py-4 dark:border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
          {subtitle ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function ProductivityScoreWidget() {
  return (
    <WidgetCard title="Productivity score" subtitle="Based on goals, habits, and focus time">
      <div className="flex items-center gap-6">
        <div
          className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-2xl font-bold text-white shadow-glow"
          aria-label="Productivity score 87 out of 100"
        >
          87
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">+12%</span> vs
            last week
          </p>
          <p className="text-slate-500 dark:text-slate-400">
            Strong focus blocks and habit consistency are driving your score.
          </p>
        </div>
      </div>
    </WidgetCard>
  );
}

export function TodaysTasksWidget() {
  const items = [
    { time: '9:00', title: 'Deep work — Personal OS dashboard', tag: 'Focus', done: true },
    { time: '12:00', title: 'Team standup', tag: 'Meeting', done: true },
    { time: '15:00', title: 'Review PR #482', tag: 'Code', done: false },
    { time: '18:00', title: 'Yoga — 30 min', tag: 'Health', done: false },
  ];

  return (
    <WidgetCard
      title="Today\u2019s tasks"
      subtitle="4 items · 2 completed"
      action={
        <button type="button" className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
          View all
        </button>
      }
      className="lg:col-span-2"
    >
      <ol className="divide-y divide-border/60 dark:divide-slate-800 -mx-5 -mb-5">
        {items.map((item) => (
          <li key={item.title} className="flex items-center gap-3 px-5 py-3">
            <span className="w-12 text-xs font-mono text-slate-500">{item.time}</span>
            <input type="checkbox" defaultChecked={item.done} aria-label={item.title} className="h-4 w-4 rounded" />
            <span className={cna('flex-1 text-sm', item.done && 'text-slate-400 line-through')}>{item.title}</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold dark:bg-slate-800">{item.tag}</span>
          </li>
        ))}
      </ol>
    </WidgetCard>
  );
}

export function GoalProgressWidget() {
  const goals = [
    { name: 'Launch MVP', progress: 72 },
    { name: 'Read 12 books', progress: 41 },
    { name: 'Run 500 km', progress: 58 },
  ];

  return (
    <WidgetCard title="Goal progress" subtitle="Top active goals">
      <ul className="space-y-4">
        {goals.map((g) => (
          <li key={g.name}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-medium text-slate-900 dark:text-white">{g.name}</span>
              <span className="tabular-nums text-slate-500">{g.progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${g.progress}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}

export function StudyProgressWidget() {
  return (
    <WidgetCard title="Study progress" subtitle="This week">
      <div className="grid grid-cols-3 gap-3 text-center">
        <Stat label="Hours" value="12.5" />
        <Stat label="Sessions" value="8" />
        <Stat label="Streak" value="5d" />
      </div>
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        Algorithms and system design modules are on track.
      </p>
    </WidgetCard>
  );
}

export function CodingProgressWidget() {
  return (
    <WidgetCard title="Coding progress" subtitle="GitHub sync (demo)">
      <div className="space-y-3 text-sm">
        <Row label="Commits" value="23" />
        <Row label="PRs merged" value="4" />
        <Row label="Focus repos" value="personal-os, api-core" />
      </div>
    </WidgetCard>
  );
}

export function FinanceSummaryWidget() {
  return (
    <WidgetCard title="Finance summary" subtitle="July 2026">
      <div className="grid grid-cols-2 gap-4">
        <Stat label="Spent" value="৳ 42.1k" />
        <Stat label="Saved" value="৳ 18.4k" />
      </div>
      <p className="mt-3 text-xs text-emerald-600 dark:text-emerald-400">Within budget · 6 days left</p>
    </WidgetCard>
  );
}

export function HabitTrackerWidget() {
  const habits = [
    { name: 'Read 20 minutes', progress: 70 },
    { name: '10k steps', progress: 64 },
    { name: 'Meditate', progress: 80 },
  ];

  return (
    <WidgetCard title="Habit tracker" subtitle="Daily streaks">
      <ul className="space-y-3">
        {habits.map((h) => (
          <li key={h.name}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{h.name}</span>
              <span className="text-slate-500">{h.progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-indigo-500" style={{ width: `${h.progress}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}

export function CalendarWidget() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const events = [
    { day: 'Wed', title: 'Design review', time: '14:00' },
    { day: 'Fri', title: 'Sprint retro', time: '16:30' },
  ];

  return (
    <WidgetCard title="Calendar" subtitle="Upcoming 7 days">
      <div className="mb-4 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-slate-500">
        {days.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <ul className="space-y-2 text-sm">
        {events.map((e) => (
          <li key={e.title} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/50">
            <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">{e.day}</span>
            <span className="flex-1">{e.title}</span>
            <span className="text-xs text-slate-500">{e.time}</span>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}

export function RecentActivitiesWidget() {
  const items = [
    { action: 'Completed habit', detail: 'Read 20 minutes', when: '2h ago' },
    { action: 'Updated goal', detail: 'Launch MVP → 72%', when: '5h ago' },
    { action: 'Signed in', detail: 'Chrome · Windows', when: 'Yesterday' },
  ];

  return (
    <WidgetCard title="Recent activities" subtitle="Your latest events">
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.detail} className="border-l-2 border-brand-200 pl-3 dark:border-brand-500/40">
            <p className="text-sm font-medium text-slate-900 dark:text-white">{item.action}</p>
            <p className="text-xs text-slate-500">{item.detail} · {item.when}</p>
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}

export function AISuggestionsWidget() {
  const tips = [
    'Block 90 minutes tomorrow morning for deep work on goals.',
    'You have 3 habits below 70% — consider lowering difficulty.',
    'Finance spend is trending up; review subscriptions this week.',
  ];

  return (
    <WidgetCard title="AI suggestions" subtitle="Personalized insights (demo)">
      <ul className="space-y-3">
        {tips.map((tip) => (
          <li
            key={tip}
            className="rounded-lg border border-brand-100/80 bg-brand-50/50 px-3 py-2 text-sm text-slate-700 dark:border-brand-500/20 dark:bg-brand-500/5 dark:text-slate-300"
          >
            {tip}
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
      <p className="text-lg font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-900 dark:text-white">{value}</span>
    </div>
  );
}
