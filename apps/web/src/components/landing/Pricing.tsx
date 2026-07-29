import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cna } from '@/lib/cna';

type Tier = {
  id: 'free' | 'pro' | 'team';
  name: string;
  price: { monthly: number; yearly: number };
  description: string;
  highlighted?: boolean;
  cta: { label: string; to: string };
  features: ReadonlyArray<string>;
};

const tiers: ReadonlyArray<Tier> = [
  {
    id: 'free',
    name: 'Starter',
    price: { monthly: 0, yearly: 0 },
    description: 'For individuals getting started with a single module.',
    cta: { label: 'Get started', to: '/signup' },
    features: [
      '1 active module (Goals or Habits)',
      'Up to 100 notes',
      'Daily review',
      'Mobile + desktop',
    ],
  },
  {
    id: 'pro',
    name: 'Personal',
    price: { monthly: 12, yearly: 9 },
    description: 'For people who want the full life OS, modules included.',
    highlighted: true,
    cta: { label: 'Start free trial', to: '/signup' },
    features: [
      'All 6 modules',
      'Unlimited notes & backlinks',
      'Linked calendars',
      'AI assistant (coming soon)',
      'Daily + weekly review',
      'End-to-end encryption',
    ],
  },
  {
    id: 'team',
    name: 'Team',
    price: { monthly: 24, yearly: 19 },
    description: 'Shared workspaces for couples and small teams.',
    cta: { label: 'Talk to us', to: '/#contact' },
    features: [
      'Everything in Personal',
      'Up to 5 seats',
      'Shared projects & lists',
      'Audit log',
      'Priority support',
    ],
  },
];

export function Pricing() {
  const [yearly, setYearly] = useState(true);

  return (
    <section
      id="pricing"
      className="relative border-t border-border bg-surface-muted py-24 dark:border-slate-800 dark:bg-slate-900/40"
    >
      <div className="container-prose">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
            Pricing
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Simple, honest pricing
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Free during early access. Lock in a lower monthly rate with annual
            when paid plans go live.
          </p>

          {/* Toggle */}
          <div className="mt-8 inline-flex items-center rounded-full border border-border bg-white p-1 dark:border-slate-800 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={cna(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                !yearly
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={cna(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                yearly
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
              )}
            >
              Yearly
              <span className="ml-1 inline-flex items-center rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                Save 25%
              </span>
            </button>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {tiers.map((tier) => {
            const price = yearly ? tier.price.yearly : tier.price.monthly;
            return (
              <article
                key={tier.id}
                className={cna(
                  'relative flex h-full flex-col rounded-2xl border p-8 transition-all duration-300',
                  tier.highlighted
                    ? 'border-brand-500 bg-gradient-to-b from-brand-50 to-white shadow-glow-lg dark:from-brand-950/40 dark:to-slate-950'
                    : 'border-border bg-white hover:shadow-elevated dark:border-slate-800 dark:bg-slate-950',
                )}
              >
                {tier.highlighted && (
                  <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white shadow-md">
                    Most popular
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {tier.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {tier.description}
                  </p>
                </div>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                    ${price}
                  </span>
                  <span className="text-sm text-slate-500">
                    /{yearly ? 'mo billed yearly' : 'mo'}
                  </span>
                </div>

                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-slate-700 dark:text-slate-300">
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={tier.cta.to}
                  className={cna(
                    'mt-7 inline-flex h-11 items-center justify-center rounded-md text-sm font-semibold transition-all active:scale-[0.98] focus-ring',
                    tier.highlighted
                      ? 'bg-brand-600 text-white shadow-glow hover:bg-brand-700 hover:shadow-glow-lg dark:bg-brand-500 dark:hover:bg-brand-400'
                      : 'border border-border bg-white text-slate-900 hover:bg-slate-50 hover:border-border-strong dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800',
                  )}
                >
                  {tier.cta.label}
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}