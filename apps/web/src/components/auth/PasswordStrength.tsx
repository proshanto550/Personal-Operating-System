import { cna } from '@/lib/cna';

export type Strength = 0 | 1 | 2 | 3 | 4;

const labels = ['Too weak', 'Weak', 'Fair', 'Strong', 'Excellent'] as const;

const colors = [
  'bg-rose-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-emerald-600',
] as const;

/**
 * Compute password strength on a 0–4 scale.
 *
 *   0 — empty
 *   1 — length ≥ 8, any class
 *   2 — length ≥ 10, OR length ≥ 8 + uppercase + lowercase + number
 *   3 — length ≥ 10 + 3 char classes (upper/lower/digit/symbol)
 *   4 — length ≥ 14 + all 4 char classes
 */
export function computePasswordStrength(pw: string): Strength {
  if (!pw) return 0;
  const classes = [
    /[a-z]/.test(pw),
    /[A-Z]/.test(pw),
    /[0-9]/.test(pw),
    /[^A-Za-z0-9]/.test(pw),
  ].filter(Boolean).length;
  if (pw.length >= 14 && classes === 4) return 4;
  if (pw.length >= 10 && classes >= 3) return 3;
  if (pw.length >= 10) return 2;
  if (pw.length >= 8 && classes >= 3) return 2;
  if (pw.length >= 8) return 1;
  return 1;
}

type PasswordStrengthProps = {
  password: string;
  className?: string;
};

/**
 * PasswordStrength — 4-bar meter + label, animates as password changes.
 */
export function PasswordStrength({ password, className }: PasswordStrengthProps) {
  const score = computePasswordStrength(password);
  const visible = password.length > 0;
  const pct = (score / 4) * 100;

  return (
    <div
      className={cna(
        'transition-opacity duration-200',
        visible ? 'opacity-100' : 'opacity-0',
        className,
      )}
      aria-hidden={!visible}
    >
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={cna(
              'h-1 flex-1 rounded-full bg-slate-200 transition-all duration-300 dark:bg-slate-800',
              visible && step <= score ? colors[score] : '',
              visible && step === score ? 'shadow-sm' : '',
            )}
          />
        ))}
      </div>
      <div className="mt-1.5 flex items-center justify-between text-xs">
        <span
          className={cna(
            'font-medium transition-colors',
            score <= 1
              ? 'text-rose-600 dark:text-rose-400'
              : score === 2
                ? 'text-amber-600 dark:text-amber-400'
                : score >= 3
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500',
          )}
        >
          {labels[score]}
        </span>
        <span className="text-slate-500 dark:text-slate-400">
          {pct}% strength
        </span>
      </div>
    </div>
  );
}