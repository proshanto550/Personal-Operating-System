import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cna } from '@/lib/cna';

type AuthCheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: React.ReactNode;
  description?: React.ReactNode;
};

/**
 * AuthCheckbox — accessible custom-styled checkbox with optional
 * helper text rendered on a second line.
 */
export function AuthCheckbox({
  label,
  description,
  id,
  className,
  ...rest
}: AuthCheckboxProps) {
  const reactId = useId();
  const fieldId = id ?? `auth-checkbox-${reactId}`;
  const descId = description ? `${fieldId}-desc` : undefined;

  return (
    <label
      htmlFor={fieldId}
      className={cna(
        'group flex cursor-pointer items-start gap-2.5 rounded text-sm text-slate-700 dark:text-slate-300',
        className,
      )}
    >
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          id={fieldId}
          type="checkbox"
          aria-describedby={descId}
          className="peer sr-only"
          {...rest}
        />
        <span
          aria-hidden
          className="flex h-4 w-4 items-center justify-center rounded border border-border-strong bg-white transition-colors peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2 dark:border-slate-600 dark:bg-slate-900 dark:peer-checked:border-brand-500 dark:peer-checked:bg-brand-500"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3 w-3 text-white opacity-0 transition-opacity peer-checked:opacity-100"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </span>
      </span>

      <span className="flex flex-col leading-snug">
        <span>{label}</span>
        {description && (
          <span
            id={descId}
            className="mt-0.5 text-xs text-slate-500 dark:text-slate-400"
          >
            {description}
          </span>
        )}
      </span>
    </label>
  );
}