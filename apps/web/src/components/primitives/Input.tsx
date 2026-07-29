import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cna } from '@/lib/cna';

/**
 * Input — labeled text field with optional left/right adornments and a
 * deterministic `htmlFor` link between label and control.
 *
 * Use `error` to render the field in its invalid state and surface a
 * helper message below. `hint` renders muted guidance when there's no
 * error.
 */

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    leftAddon,
    rightAddon,
    className,
    id,
    type = 'text',
    required,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = error
    ? `${fieldId}-error`
    : hint
    ? `${fieldId}-hint`
    : undefined;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={fieldId}
          className="text-sm font-medium text-slate-700"
        >
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
      )}

      <div
        className={cna(
          'relative flex items-center rounded border bg-white shadow-sm transition-colors',
          'focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500',
          error ? 'border-red-500' : 'border-border',
        )}
      >
        {leftAddon && (
          <span className="flex items-center pl-3 text-slate-400">
            {leftAddon}
          </span>
        )}
        <input
          ref={ref}
          id={fieldId}
          type={type}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cna(
            'block w-full bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-subtle',
            className,
          )}
          {...rest}
        />
        {rightAddon && (
          <span className="flex items-center pr-3 text-slate-400">
            {rightAddon}
          </span>
        )}
      </div>

      {error ? (
        <p id={`${fieldId}-error`} className="text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
});