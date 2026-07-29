import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type AuthShellProps = {
  /**
   * Marketing panel content (left side on desktop). Hidden on mobile.
   */
  brand: ReactNode;
  /**
   * Form content (right side).
   */
  children: ReactNode;
};

/**
 * AuthShell — split-screen layout for /login and /signup.
 *
 * Mobile  (<lg): single column, no brand panel.
 * Desktop (≥lg): brand panel on the left with animated gradients;
 *                form card on the right.
 */
export function AuthShell({ brand, children }: AuthShellProps) {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full lg:min-h-[calc(100vh-4rem)]">
      {/* Decorative background (visible behind everything) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-surface-muted via-white to-brand-50 dark:from-slate-950 dark:via-slate-950 dark:to-brand-950/30"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 grid-bg opacity-50"
      />
      <div
        aria-hidden
        className="absolute -left-32 top-1/4 -z-0 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl animate-blob dark:bg-brand-500/30"
      />
      <div
        aria-hidden
        className="absolute -right-32 bottom-1/4 -z-0 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl animate-blob dark:bg-indigo-500/25"
        style={{ animationDelay: '-6s' }}
      />

      <div className="relative grid min-h-[calc(100vh-4rem)] w-full grid-cols-1 lg:grid-cols-2">
        {/* Brand panel — hidden on mobile */}
        <aside
          aria-hidden
          className="relative hidden overflow-hidden border-r border-border bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800 p-12 text-white lg:flex lg:flex-col lg:justify-between"
        >
          {/* Decorative */}
          <div
            aria-hidden
            className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-white/10 blur-3xl animate-blob"
          />
          <div
            aria-hidden
            className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl animate-blob"
            style={{ animationDelay: '-4s' }}
          />
          <div
            aria-hidden
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* Top — back link */}
          <Link
            to="/"
            className="relative inline-flex w-fit items-center gap-2 rounded-md px-2 py-1 text-sm font-medium text-white/80 transition-colors hover:text-white focus-ring"
          >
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
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back home
          </Link>

          {/* Middle — content */}
          <div className="relative mx-auto max-w-md animate-fade-in-up">
            {brand}
          </div>

          {/* Bottom — signature */}
          <div className="relative text-xs text-white/60">
            © {new Date().getFullYear()} Personal OS
          </div>
        </aside>

        {/* Form panel */}
        <main className="relative flex items-center justify-center px-6 py-10 sm:px-8 lg:px-12">
          {/* Mobile-only back link */}
          <Link
            to="/"
            className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-ring dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
          >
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
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back
          </Link>

          <div className="w-full max-w-md animate-fade-in-up">{children}</div>
        </main>
      </div>
    </div>
  );
}
