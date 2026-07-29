type Testimonial = {
  quote: string;
  name: string;
  title: string;
  initials: string;
  tint: string;
  rating: number;
};

const testimonials: ReadonlyArray<Testimonial> = [
  {
    quote:
      'I dropped four apps inside a week. Personal OS holds the whole picture — goals down to the day, without the meeting vibes.',
    name: 'Aisha K.',
    title: 'Founder, Nimbus Studio',
    initials: 'AK',
    tint: 'from-brand-500 to-indigo-500',
    rating: 5,
  },
  {
    quote:
      'The habit streaks are the only ones I actually maintain. Everything else gets out of the way so the practice can take root.',
    name: 'Daniel R.',
    title: 'Software engineer',
    initials: 'DR',
    tint: 'from-emerald-500 to-teal-500',
    rating: 5,
  },
  {
    quote:
      'My weekly review takes 20 minutes instead of 90. The calendar + goals + notes loop is genuinely well-thought-out.',
    name: 'Maya S.',
    title: 'Designer & runner',
    initials: 'MS',
    tint: 'from-rose-500 to-pink-500',
    rating: 5,
  },
];

function Stars({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={i < count ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.5"
          className={`h-4 w-4 ${
            i < count ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'
          }`}
        >
          <path d="M12 2 14.6 9h7l-5.6 4.2L18.6 22 12 17.8 5.4 22l2.6-8.8L2.4 9h7L12 2z" />
        </svg>
      ))}
    </div>
  );
}

export function Testimonials() {
  return (
    <section
      id="about"
      className="relative border-t border-border bg-white py-24 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="container-prose">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
            Loved by early users
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            People actually use it. Then they stick.
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            From founders to designers to engineers — the system earns a place
            by being calm, not loud.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="group flex h-full flex-col rounded-xl border border-border bg-surface-muted p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900/50"
            >
              <Stars count={t.rating} />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                <span aria-hidden className="text-2xl text-brand-500">“</span>
                {t.quote}
                <span aria-hidden className="text-2xl text-brand-500">”</span>
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${t.tint} text-sm font-semibold text-white shadow-sm`}
                >
                  {t.initials}
                </span>
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.name}
                  </div>
                  <div className="text-xs text-slate-500">{t.title}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Stats strip */}
        <div className="mt-20 grid grid-cols-2 gap-6 rounded-2xl border border-border bg-gradient-to-br from-surface-muted to-white p-8 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950 md:grid-cols-4">
          {[
            { value: '2,400+', label: 'Early users' },
            { value: '4.9/5', label: 'Average rating' },
            { value: '92%', label: 'Week-4 retention' },
            { value: '< 8 min', label: 'Daily review time' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {stat.value}
              </div>
              <div className="mt-1 text-xs uppercase tracking-wider text-slate-500">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}