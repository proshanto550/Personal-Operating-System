import type { ReactNode } from 'react';
import { cna } from '@/lib/cna';

interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
  tone?: string;
}

/**
 * EmptyState — uniform "nothing here yet" panel.
 * Used by module pages (no dashboards yet, by spec).
 */
export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cna(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-white px-6 py-12 text-center',
        className,
      )}
    >
      {icon && (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-subtle text-slate-400">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="max-w-sm text-sm text-slate-500">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}