const features: ReadonlyArray<{
  title: string;
  description: string;
  icon: () => JSX.Element;
  tint: string;
}> = [
  {
    title: 'Goals & OKRs',
    description:
      'Set quarterly outcomes, break them into weekly commitments, and watch the chain of cause and effect unfold.',
    tint: 'from-brand-500 to-indigo-500',
    icon: () => (
      <path d="M12 2 4 7v6c0 5 3.5 8.5 8 9 4.5-.5 8-4 8-9V7l-8-5z" />
    ),
  },
  {
    title: 'Habits & streaks',
    description:
      'Tiny daily anchors that compound. Visual streaks, friction-free check-offs, and weekly reflections.',
    tint: 'from-emerald-500 to-teal-500',
    icon: () => (
      <path d="M22 12 12 2 2 12l4 4v6h6v-4h4v4h6v-6l-4-4z M9 13l2 2 4-4" />
    ),
  },
  {
    title: 'Calendar & focus',
    description:
      'Time-block your week. Pair focus sessions with tasks; protect deep work from pull-notifications.',
    tint: 'from-amber-500 to-orange-500',
    icon: () => (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 9h18M8 3v4M16 3v4" />
      </>
    ),
  },
  {
    title: 'Finance & runway',
    description:
      'Cash-flow clarity without spreadsheets. Track accounts, surface insights, and forecast your runway.',
    tint: 'from-rose-500 to-pink-500',
    icon: () => (
      <path d="M3 12 12 4l9 8M5 10v10h14V10M9 14h6" />
    ),
  },
  {
    title: 'Notes & projects',
    description:
      'Linked notes. Project plans. Daily reviews. Markdown, backlinks, and a search bar that actually finds things.',
    tint: 'from-violet-500 to-purple-500',
    icon: () => (
      <path d="M4 4h12l4 4v12H4z M4 12h16 M9 4v4h7" />
    ),
  },
  {
    title: 'Health & reading',
    description:
      'Sleep, steps, mood, and weight alongside a non-judgmental reading tracker. Trends, not queues.',
    tint: 'from-cyan-500 to-sky-500',
    icon: () => (
      <path d="M3 12a9 9 0 0 1 18 0 9 9 0 0 1-18 0z M12 7v5l3 3" />
    ),
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="relative border-t border-border bg-surface-muted py-24 dark:border-slate-800 dark:bg-slate-900/40"
    >
      <div className="container-prose">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
            Everything in one place
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Built around the way real life works
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Six modules. One workspace. Each one earns its place by making the
            rest of your life easier to coordinate.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="group relative overflow-hidden rounded-xl border border-border bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-950"
            >
              <div
                aria-hidden
                className={`absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${feature.tint} opacity-10 blur-2xl transition-opacity duration-500 group-hover:opacity-20`}
              />
              <div
                className={`relative inline-flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br ${feature.tint} text-white shadow-md transition-transform duration-300 group-hover:scale-110`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  {feature.icon()}
                </svg>
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}