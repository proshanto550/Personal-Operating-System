import { Link } from 'react-router-dom';
import { cna } from '@/lib/cna';

const ctaPrimary =
  'inline-flex h-11 items-center justify-center gap-2 rounded-md bg-brand-600 px-6 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-700 hover:shadow-glow-lg focus-ring active:scale-[0.98] dark:bg-brand-500 dark:hover:bg-brand-400';
const ctaSecondary =
  'inline-flex h-11 items-center justify-center gap-2 rounded-md border border-border bg-white px-6 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 hover:border-border-strong focus-ring dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800';

const trustLogos = ['Acme', 'Globex', 'Initech', 'Hooli', 'Umbrella', 'Stark'];

/**
 * Hero — first fold. Headline, dual CTA, trust strip, decorative visual.
 */
export function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-white dark:bg-slate-950"
    >
      {/* Decorative background: gradient + grid + floating blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-hero-glow dark:bg-hero-glow-dark mask-fade-b"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 grid-bg opacity-60"
      />
      <div
        aria-hidden
        className="absolute -top-24 left-1/2 -z-10 h-96 w-[600px] -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl animate-blob dark:bg-brand-500/30"
      />
      <div
        aria-hidden
        className="absolute -right-32 top-32 -z-10 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl animate-blob dark:bg-indigo-500/25"
        style={{ animationDelay: '-4s' }}
      />

      <div className="container-prose relative pt-20 pb-24 md:pt-28 md:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          {/* Badge */}
          <div className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:border-brand-800/60 dark:bg-brand-950/60 dark:text-brand-300">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500" />
            </span>
            Now in early access — built for individuals
          </div>

          {/* Headline */}
          <h1 className="animate-fade-in-up mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl dark:text-white [animation-delay:80ms]">
            One{' '}
            <span className="text-gradient">operating system</span>
            <br className="hidden sm:block" /> for your{' '}
            <span className="relative inline-block">
              whole life
              <span
                aria-hidden
                className="absolute -bottom-2 left-0 right-0 h-3 bg-gradient-to-r from-brand-500/30 via-indigo-500/30 to-transparent"
              />
            </span>
            .
          </h1>

          {/* Subhead */}
          <p
            className="animate-fade-in-up mx-auto mt-6 max-w-2xl text-base text-slate-600 sm:text-lg dark:text-slate-300"
            style={{ animationDelay: '160ms' }}
          >
            Personal OS unifies your goals, habits, calendar, finance, notes,
            projects, health, and reading into a single calm workspace — built
            around you, not the other way around.
          </p>

          {/* CTAs */}
          <div
            className="animate-fade-in-up mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
            style={{ animationDelay: '240ms' }}
          >
            <Link to="/signup" className={cna(ctaPrimary)}>
              Start free
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </Link>
            <Link to="/#features" className={ctaSecondary}>
              See what's inside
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
                <path d="M12 5v14M5 12l7 7 7-7" />
              </svg>
            </Link>
          </div>

          {/* Trust strip */}
          <div
            className="animate-fade-in-up mt-14"
            style={{ animationDelay: '360ms' }}
          >
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">
              Trusted by ambitious people at
            </p>
            <div className="mt-5 grid grid-cols-3 items-center gap-x-6 gap-y-4 opacity-70 sm:grid-cols-6">
              {trustLogos.map((name) => (
                <span
                  key={name}
                  className="text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-400"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Floating product preview */}
        <div
          className="animate-fade-in-up relative mx-auto mt-16 max-w-5xl"
          style={{ animationDelay: '480ms' }}
        >
          <div className="relative rounded-2xl border border-border bg-surface-muted p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="rounded-xl border border-border bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
              <DashboardMock />
            </div>
          </div>
          {/* Glow under mock */}
          <div
            aria-hidden
            className="absolute -inset-x-12 -bottom-12 -z-10 h-24 bg-gradient-to-t from-brand-500/20 to-transparent blur-2xl"
          />
        </div>
      </div>
    </section>
  );
}

function DashboardMock() {
  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Sidebar */}
      <div className="col-span-3 hidden rounded-lg bg-slate-50 p-3 sm:block dark:bg-slate-900/60">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 text-xs font-bold text-white">
            P
          </span>
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            Personal OS
          </span>
        </div>
        <div className="mt-4 space-y-1.5">
          {['Today', 'Goals', 'Habits', 'Projects', 'Notes', 'Reading'].map(
            (item, i) => (
              <div
                key={item}
                className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs ${
                  i === 0
                    ? 'bg-brand-50 font-medium text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    i === 0 ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                />
                {item}
              </div>
            ),
          )}
        </div>
      </div>

      {/* Main */}
      <div className="col-span-12 space-y-4 sm:col-span-9">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500">
              Tuesday, July 29
            </div>
            <div className="text-lg font-semibold text-slate-900 dark:text-white">
              Good morning — here's what's ahead
            </div>
          </div>
          <div className="hidden gap-1.5 sm:flex">
            <div className="h-8 w-8 rounded-md border border-border bg-white dark:border-slate-800 dark:bg-slate-900" />
            <div className="h-8 w-8 rounded-md border border-border bg-white dark:border-slate-800 dark:bg-slate-900" />
          </div>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Tasks', value: '7', tint: 'from-brand-500/15' },
            { label: 'Habits', value: '4/5', tint: 'from-emerald-500/15' },
            { label: 'Focus', value: '2.5h', tint: 'from-amber-500/15' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className={`rounded-lg border border-border bg-gradient-to-b ${kpi.tint} to-transparent p-3 dark:border-slate-800`}
            >
              <div className="text-xs text-slate-500">{kpi.label}</div>
              <div className="text-xl font-semibold text-slate-900 dark:text-white">
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Tasks */}
        <div className="rounded-lg border border-border p-3 dark:border-slate-800">
          <div className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
            Today's plan
          </div>
          <div className="space-y-2">
            {[
              { title: 'Draft Q3 review', done: true },
              { title: 'Deep work — design tokens', done: true },
              { title: 'Review habit tracker PR', done: false },
              { title: 'Read 30 pages — re:Work', done: false },
            ].map((task) => (
              <div
                key={task.title}
                className="flex items-center gap-3 rounded-md px-2 py-1.5 text-sm"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    task.done
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-border-strong dark:border-slate-700'
                  }`}
                >
                  {task.done && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      className="h-3 w-3"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </span>
                <span
                  className={
                    task.done
                      ? 'text-slate-400 line-through dark:text-slate-500'
                      : 'text-slate-700 dark:text-slate-300'
                  }
                >
                  {task.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}