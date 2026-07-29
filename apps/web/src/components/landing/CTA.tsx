import { Link } from 'react-router-dom';

export function CTA() {
  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-border bg-white py-24 dark:border-slate-800 dark:bg-slate-950"
    >
      {/* Decorative gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-hero-glow dark:bg-hero-glow-dark"
      />
      <div className="container-narrow relative">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-700 p-12 text-center shadow-2xl">
          {/* Decorative blobs */}
          <div
            aria-hidden
            className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-blob"
          />
          <div
            aria-hidden
            className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl animate-blob"
            style={{ animationDelay: '-6s' }}
          />

          <h2 className="relative text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Make today the day you stop juggling apps.
          </h2>
          <p className="relative mx-auto mt-3 max-w-2xl text-base text-white/80">
            One calm workspace for everything that matters. Free during early
            access — bring your whole life, leave when you want.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/signup"
              className="inline-flex h-11 items-center justify-center rounded-md bg-white px-6 text-sm font-semibold text-brand-700 shadow-sm transition-all hover:bg-slate-100 hover:shadow-md focus-ring active:scale-[0.98]"
            >
              Start free — no credit card
            </Link>
            <Link
              to="/#features"
              className="inline-flex h-11 items-center justify-center rounded-md border border-white/30 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-ring"
            >
              Take a tour
            </Link>
          </div>

          {/* Signature */}
          <p className="relative mt-8 text-sm text-white/60">
            Have questions?{' '}
            <Link to="/contact" className="underline underline-offset-4 hover:text-white">
              Get in touch
            </Link>{' '}
            — we read every message.
          </p>
        </div>
      </div>
    </section>
  );
}