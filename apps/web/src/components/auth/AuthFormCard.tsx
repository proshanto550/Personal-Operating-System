import type { ReactNode } from 'react';
import { cna } from '@/lib/cna';

type AuthFormCardProps = {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

/**
 * AuthFormCard — glassmorphism container for auth forms.
 *
 * Backdrop-blur on white/10 (light) and slate-950/40 (dark) with a
 * gradient border that catches light from the top-left.
 */
export function AuthFormCard({ title, subtitle, children, footer }: AuthFormCardProps) {
  return (
    <div className="relative">
      {/* Gradient glow behind card */}
      <div
        aria-hidden
        className="absolute -inset-px rounded-2xl bg-gradient-to-br from-brand-500/30 via-transparent to-indigo-500/30 opacity-50 blur-md"
      />

      <div
        className={cna(
          'relative overflow-hidden rounded-2xl border border-border/60 bg-white/80 shadow-2xl backdrop-blur-xl',
          'dark:border-slate-700/60 dark:bg-slate-950/70',
        )}
      >
        {/* Top edge highlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent dark:via-white/20"
        />

        <div className="p-7 sm:p-9">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {subtitle}
              </p>
            )}
          </div>

          {children}

          {footer && (
            <div className="mt-6 border-t border-border/60 pt-5 text-center text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}