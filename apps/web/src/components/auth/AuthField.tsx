import { forwardRef, useId, useState } from 'react';
import type {
  InputHTMLAttributes,
  ReactNode,
} from 'react';
import { cna } from '@/lib/cna';

type CommonProps = {
  label: string;
  hint?: string;
  error?: string;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
};

type AuthFieldProps = CommonProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
    type?: 'text' | 'email' | 'password' | 'url';
  };

const baseInput =
  'block w-full rounded-md border bg-white/60 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 transition-colors focus-ring disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500';

/**
 * AuthField — labelled input with optional hint, error, addons, and
 * a built-in show/hide toggle for `type="password"`.
 */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(
  function AuthField(
    { label, hint, error, leftAddon, rightAddon, type = 'text', id, className, ...rest },
    ref,
  ) {
    const reactId = useId();
    const fieldId = id ?? `auth-${reactId}`;
    const hintId = `${fieldId}-hint`;
    const errorId = `${fieldId}-error`;
    const [reveal, setReveal] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword && reveal ? 'text' : type;

    const describedBy =
      [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') ||
      undefined;

    return (
      <div>
        <label
          htmlFor={fieldId}
          className="block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          {label}
        </label>

        <div
          className={cna(
            'group relative mt-1.5 flex items-center rounded-md border bg-white/60 shadow-sm transition-all duration-150 dark:bg-slate-900/60',
            error
              ? 'border-rose-400/80 focus-within:border-rose-500 focus-within:ring-2 focus-within:ring-rose-500/20 dark:border-rose-500/60 dark:focus-within:ring-rose-500/20'
              : 'border-border focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15 dark:border-slate-700 dark:focus-within:ring-brand-400/20',
            leftAddon && 'pl-2.5',
            (rightAddon || isPassword) && 'pr-1.5',
          )}
        >
          {leftAddon && (
            <span className="flex shrink-0 items-center pl-1 text-slate-400 transition-colors group-focus-within:text-brand-500 dark:text-slate-500 dark:group-focus-within:text-brand-400">
              {leftAddon}
            </span>
          )}

          <input
            ref={ref}
            id={fieldId}
            type={inputType}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cna(
              baseInput,
              'h-10 border-0 bg-transparent px-2.5 shadow-none focus:ring-0 focus:outline-none',
              className,
            )}
            {...rest}
          />

          {(rightAddon || isPassword) && (
            <span className="flex shrink-0 items-center">
              {isPassword && (
                <button
                  type="button"
                  onClick={() => setReveal((v) => !v)}
                  aria-label={reveal ? 'Hide password' : 'Show password'}
                  aria-pressed={reveal}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-ring dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  {reveal ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              )}
              {rightAddon}
            </span>
          )}
        </div>

        {hint && !error && (
          <p id={hintId} className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {hint}
          </p>
        )}

        {error && (
          <p
            id={errorId}
            className="mt-1.5 flex items-start gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 h-3 w-3 shrink-0"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </p>
        )}
      </div>
    );
  },
);

function EyeIcon() {
  return (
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
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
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
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}