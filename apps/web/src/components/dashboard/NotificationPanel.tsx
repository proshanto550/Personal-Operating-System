import { useState } from 'react';
import { cna } from '@/lib/cna';
import { Popover } from './Popover';

type Tone = 'brand' | 'success' | 'warning' | 'info';

type Notification = {
  id: string;
  title: string;
  body: string;
  tone: Tone;
  time: string;
  group: 'Today' | 'Yesterday' | 'Earlier this week';
  read?: boolean;
};

const ITEMS: Notification[] = [
  {
    id: '1',
    tone: 'success',
    title: 'Habit streak: 7 days 🔥',
    body: 'You completed all daily habits — keep the momentum going.',
    time: '2m ago',
    group: 'Today',
  },
  {
    id: '2',
    tone: 'brand',
    title: 'New AI weekly plan is ready',
    body: 'We drafted a plan that prioritizes deep work on Tue & Thu.',
    time: '1h ago',
    group: 'Today',
  },
  {
    id: '3',
    tone: 'info',
    title: 'Inbox: 3 unread items',
    body: 'You have emails from Stripe, GitHub, and Linear.',
    time: '4h ago',
    group: 'Today',
    read: true,
  },
  {
    id: '4',
    tone: 'warning',
    title: 'Budget alert — Food category',
    body: 'You\u2019ve used 85% of this month\u2019s dining budget.',
    time: 'Yesterday · 6:42pm',
    group: 'Yesterday',
  },
  {
    id: '5',
    tone: 'brand',
    title: 'Goal: "Ship Personal OS v1" — 64% complete',
    body: 'Two key results are blocked on design review.',
    time: 'Yesterday · 9:00am',
    group: 'Yesterday',
    read: true,
  },
  {
    id: '6',
    tone: 'info',
    title: 'New device login — MacBook Pro, Dhaka',
    body: 'If this wasn\u2019t you, secure your account immediately.',
    time: 'Mon · 8:14am',
    group: 'Earlier this week',
    read: true,
  },
];

const toneStyles: Record<Tone, string> = {
  brand:
    'bg-brand-50 text-brand-700 ring-brand-100 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/20',
  success:
    'bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20',
  warning:
    'bg-amber-50 text-amber-700 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20',
  info: 'bg-sky-50 text-sky-700 ring-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20',
};

type Tab = 'all' | 'unread';

export function NotificationPanel() {
  const [tab, setTab] = useState<Tab>('all');

  const items = ITEMS.filter((n) => (tab === 'unread' ? !n.read : true));
  const grouped = items.reduce<Record<string, Notification[]>>((acc, n) => {
    (acc[n.group] ||= []).push(n);
    return acc;
  }, {});

  const unreadCount = ITEMS.filter((n) => !n.read).length;

  return (
    <Popover
      align="end"
      panelClassName="w-[22rem] sm:w-[26rem]"
      trigger={
        <button
          type="button"
          aria-label="Open notifications"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border/60 bg-white/70 text-slate-600 transition-colors hover:bg-white hover:text-slate-900 focus-ring dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
        >
          <BellIcon />
          {unreadCount > 0 && (
            <span className="absolute right-2 top-2 inline-flex h-2.5 w-2.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-rose-400 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
            </span>
          )}
        </button>
      }
    >
      <header className="flex items-center justify-between border-b border-border/60 px-4 py-3 dark:border-slate-800">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Notifications
          </h2>
          {unreadCount > 0 && (
            <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {unreadCount} new
            </span>
          )}
        </div>
        <button
          type="button"
          className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
        >
          Mark all read
        </button>
      </header>

      <div className="flex border-b border-border/60 px-2 dark:border-slate-800">
        {(['all', 'unread'] as Tab[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cna(
              'flex-1 border-b-2 px-3 py-2 text-xs font-medium capitalize transition-colors',
              tab === id
                ? 'border-brand-600 text-brand-700 dark:text-brand-300'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
            )}
          >
            {id === 'all' ? 'All' : 'Unread'}
          </button>
        ))}
      </div>

      <div className="max-h-[28rem] overflow-y-auto py-1">
        {items.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            You\u2019re all caught up. 🎉
          </div>
        ) : (
          Object.entries(grouped).map(([group, list]) => (
            <section key={group}>
              <h3 className="sticky top-0 bg-white/80 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 backdrop-blur-sm dark:bg-slate-900/80 dark:text-slate-500">
                {group}
              </h3>
              <ul>
                {list.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      className={cna(
                        'group flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60',
                        !n.read && 'bg-brand-50/40 dark:bg-brand-500/5',
                      )}
                    >
                      <span
                        className={cna(
                          'mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1',
                          toneStyles[n.tone],
                        )}
                      >
                        <NotificationGlyph tone={n.tone} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span
                            className={cna(
                              'truncate text-sm font-medium',
                              n.read
                                ? 'text-slate-700 dark:text-slate-300'
                                : 'text-slate-900 dark:text-white',
                            )}
                          >
                            {n.title}
                          </span>
                          {!n.read && (
                            <span className="mt-1.5 inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                          )}
                        </span>
                        <span className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                          {n.body}
                        </span>
                        <span className="mt-1 inline-block text-[10px] text-slate-400 dark:text-slate-500">
                          {n.time}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>

      <footer className="border-t border-border/60 px-4 py-2.5 text-center dark:border-slate-800">
        <a
          href="/dashboard/inbox"
          className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
        >
          View all activity →
        </a>
      </footer>
    </Popover>
  );
}

function BellIcon() {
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
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function NotificationGlyph({ tone }: { tone: Tone }) {
  const map: Record<Tone, React.ReactNode> = {
    brand: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5"
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v4M12 18v4M22 12h-4M6 12H2" />
      </svg>
    ),
    success: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5"
      >
        <path d="M5 13l4 4L19 7" />
      </svg>
    ),
    warning: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5"
      >
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <path d="M12 9v4M12 17h.01" />
      </svg>
    ),
    info: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
    ),
  };
  return map[tone];
}