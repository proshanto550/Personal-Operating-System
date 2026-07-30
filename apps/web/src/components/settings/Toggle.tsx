import { cna } from '@/lib/cna';

type ToggleProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  id?: string;
};

/**
 * Toggle — a controlled, accessible switch.
 * Renders a hidden checkbox input so it works with native forms + keyboard.
 */
export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  size = 'md',
  id,
}: ToggleProps) {
  const toggleId =
    id ?? `toggle-${Math.random().toString(36).slice(2, 9)}`;
  const dims =
    size === 'sm'
      ? { track: 'h-5 w-9', thumb: 'h-4 w-4', translate: 'translate-x-4' }
      : { track: 'h-6 w-11', thumb: 'h-5 w-5', translate: 'translate-x-5' };

  return (
    <label
      htmlFor={toggleId}
      className={cna(
        'flex items-start gap-3',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
      )}
    >
      <span className="relative inline-block shrink-0">
        <input
          id={toggleId}
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          aria-label={label}
        />
        <span
          className={cna(
            'block rounded-full bg-slate-200 transition-colors peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500/40 dark:bg-slate-700 dark:peer-checked:bg-brand-500',
            dims.track,
          )}
          aria-hidden
        />
        <span
          className={cna(
            'pointer-events-none absolute left-0.5 top-0.5 block rounded-full bg-white shadow ring-0 transition-transform peer-checked:translate-x-0',
            dims.thumb,
            checked && dims.translate,
          )}
          aria-hidden
        />
      </span>
      {(label || description) && (
        <span className="flex flex-col">
          {label && (
            <span className="text-sm font-medium text-slate-900 dark:text-white">
              {label}
            </span>
          )}
          {description && (
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
}
