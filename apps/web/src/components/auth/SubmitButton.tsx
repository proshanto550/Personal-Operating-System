import { cna } from '@/lib/cna';

/**
 * SubmitButton — primary CTA with spinner state.
 *
 * Variant `primary` matches the gradient brand CTA used across auth pages.
 */
export function SubmitButton({
  loading,
  children,
  loadingLabel = 'Working…',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  loadingLabel?: string;
}) {
  return (
    <button
      {...rest}
      disabled={loading || rest.disabled}
      className={cna(
        'relative inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white shadow-glow transition-all',
        'hover:bg-brand-700 hover:shadow-glow-lg focus-ring active:scale-[0.99] active:shadow-sm',
        'disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:bg-brand-600 disabled:hover:shadow-glow',
        'dark:bg-brand-500 dark:hover:bg-brand-400',
      )}
    >
      <span
        className={cna(
          'inline-flex items-center gap-2 transition-opacity',
          loading ? 'opacity-0' : 'opacity-100',
        )}
      >
        {children}
      </span>
      {loading && (
        <span className="absolute inset-0 inline-flex items-center justify-center gap-2">
          <svg
            className="h-4 w-4 animate-spin text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
          <span>{loadingLabel}</span>
        </span>
      )}
    </button>
  );
}