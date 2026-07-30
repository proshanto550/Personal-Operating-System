import { useState } from 'react';
import { SettingsSection } from '@/components/settings';

type Errors = Partial<Record<'current' | 'next' | 'confirm', string>>;

/**
 * PasswordSection — change password.
 * Local validation only; the API call is intentionally stubbed.
 */
export function PasswordSection() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState(false);
  const [show, setShow] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Errors = {};
    if (!current) nextErrors.current = 'Enter your current password.';
    if (next.length < 8) nextErrors.next = 'Use at least 8 characters.';
    else if (!/[A-Z]/.test(next) || !/[a-z]/.test(next) || !/[0-9]/.test(next))
      nextErrors.next = 'Include uppercase, lowercase, and a number.';
    if (next !== confirm) nextErrors.confirm = "Passwords don't match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSaved(true);
    setCurrent('');
    setNext('');
    setConfirm('');
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <SettingsSection
      id="password"
      title="Password"
      description="Use a strong password. We'll sign you out of other devices after a change."
      footer={
        <>
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="mr-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {show ? 'Hide' : 'Show'} passwords
          </button>
          <button
            type="submit"
            form="password-form"
            className="rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2 text-sm font-semibold text-white shadow-elevated hover:shadow-glow"
          >
            {saved ? 'Updated ✓' : 'Update password'}
          </button>
        </>
      }
    >
      <form id="password-form" onSubmit={onSubmit} className="space-y-4">
        <PwField
          label="Current password"
          value={current}
          onChange={setCurrent}
          show={show}
          error={errors.current}
          autoComplete="current-password"
        />
        <PwField
          label="New password"
          value={next}
          onChange={setNext}
          show={show}
          error={errors.next}
          autoComplete="new-password"
          hint="At least 8 characters with uppercase, lowercase, and a number."
        />
        <PwField
          label="Confirm new password"
          value={confirm}
          onChange={setConfirm}
          show={show}
          error={errors.confirm}
          autoComplete="new-password"
        />

        <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/40">
          <p className="font-medium text-slate-700 dark:text-slate-300">
            Forgot your password?
          </p>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            We can email you a reset link.{' '}
            <a
              className="text-brand-600 hover:underline dark:text-brand-400"
              href="/forgot-password"
            >
              Reset password
            </a>
          </p>
        </div>
      </form>
    </SettingsSection>
  );
}

type PwFieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  error?: string;
  hint?: string;
  autoComplete?: string;
};

function PwField({ label, value, onChange, show, error, hint, autoComplete }: PwFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
      {error ? (
        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}
