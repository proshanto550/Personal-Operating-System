import { cna } from '@/lib/cna';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

/**
 * Spinner — accessible loading indicator with role="status".
 * Use `label` for screen-reader announcements; visual is purely decorative.
 */
export function Spinner({ size = 'md', label = 'Loading…', className }: SpinnerProps) {
  const dim = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  return (
    <div
      role="status"
      aria-live="polite"
      className={cna('inline-flex items-center gap-2 text-slate-500', className)}
    >
      <span
        aria-hidden="true"
        className={cna(
          'inline-block animate-spin rounded-full border-2 border-current border-r-transparent',
          dim,
        )}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}