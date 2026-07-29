import type { HTMLAttributes, ReactNode } from 'react';
import { cna } from '@/lib/cna';

export type BadgeTone =
  | 'neutral'
  | 'brand'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

/**
 * Badge — small inline label for status pills, counts, and tags.
 */
export function Badge({ tone = 'neutral', className, children, ...rest }: BadgeProps) {
  const tones: Record<BadgeTone, string> = {
    neutral: 'bg-surface-subtle text-slate-700',
    brand: 'bg-brand-50 text-brand-700',
    success: 'bg-emerald-50 text-emerald-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
    info: 'bg-sky-50 text-sky-700',
  };
  return (
    <span
      className={cna(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}