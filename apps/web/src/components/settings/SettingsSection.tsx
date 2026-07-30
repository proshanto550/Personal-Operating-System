import type { ReactNode } from 'react';
import { cna } from '@/lib/cna';

type SettingsSectionProps = {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

/**
 * SettingsSection — the canonical card layout every Settings page uses.
 * Title + optional description on the left, content on the right, optional
 * footer pinned to the bottom (typically Save / Cancel buttons).
 *
 * Responsive: stacks to single-column on small screens.
 */
export function SettingsSection({
  id,
  title,
  description,
  children,
  footer,
  className,
}: SettingsSectionProps) {
  return (
    <section
      id={id}
      className={cna(
        'rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900',
        className,
      )}
    >
      <div className="grid gap-6 p-6 md:grid-cols-3 md:p-8">
        <header className="md:col-span-1">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {description}
            </p>
          )}
        </header>
        <div className="md:col-span-2">{children}</div>
      </div>
      {footer && (
        <div className="flex items-center justify-end gap-2 border-t border-slate-200/70 px-6 py-4 dark:border-slate-800 md:px-8">
          {footer}
        </div>
      )}
    </section>
  );
}
