import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import {
  AuthField,
  AuthFormCard,
  AuthShell,
  BrandPanel,
  PasswordStrength,
  SubmitButton,
  useAuthForm,
} from '@/components/auth';
import { resetPassword } from '@/modules/auth/authApi';

const schema = z
  .object({
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .refine(
        (v) =>
          /[a-z]/.test(v) &&
          /[A-Z]/.test(v) &&
          /\d/.test(v) &&
          /[^A-Za-z0-9]/.test(v),
        { message: 'Mix uppercase, lowercase, a number, and a symbol.' },
      ),
    confirm: z.string().min(1, 'Please confirm your password'),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Passwords don't match",
    path: ['confirm'],
  });

type Values = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [done, setDone] = useState(false);

  const form = useAuthForm<Values>({
    schema,
    initialValues: { password: '', confirm: '' },
    onSubmit: async (values) => {
      if (!token) throw new Error('Reset link is invalid or expired.');
      await resetPassword({ token, password: values.password });
      setDone(true);
    },
  });

  return (
    <AuthShell
      brand={
        <BrandPanel
          kicker="New password"
          headline="Choose a strong password."
          subhead="Use a unique password you do not reuse on other sites."
          bullets={[
            'At least 8 characters',
            'Uppercase, lowercase, number, and symbol',
            'Signed out everywhere after reset',
          ]}
        />
      }
    >
      <AuthFormCard
        title="Reset password"
        subtitle={token ? 'Enter your new password below.' : 'This reset link is missing a token.'}
      >
        {done ? (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            Password updated. You can sign in with your new password.
          </p>
        ) : (
          <form onSubmit={form.handleSubmit} className="space-y-5" noValidate>
            {(form.formError || !token) && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                {form.formError || 'Invalid reset link. Request a new one from forgot password.'}
              </p>
            )}
            <div>
              <AuthField
                label="New password"
                type="password"
                autoComplete="new-password"
                value={form.values.password}
                onChange={form.onChange('password')}
                onBlur={form.onBlur('password')}
                error={form.showError('password')}
                disabled={form.isSubmitting || !token}
              />
              <PasswordStrength password={form.values.password} className="mt-2" />
            </div>
            <AuthField
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              value={form.values.confirm}
              onChange={form.onChange('confirm')}
              onBlur={form.onBlur('confirm')}
              error={form.showError('confirm')}
              disabled={form.isSubmitting || !token}
            />
            <SubmitButton loading={form.isSubmitting} disabled={!token}>
              Update password
            </SubmitButton>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
            Back to login
          </Link>
        </p>
      </AuthFormCard>
    </AuthShell>
  );
}
