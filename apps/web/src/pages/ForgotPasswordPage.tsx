import { useState } from 'react';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import {
  AuthField,
  AuthFormCard,
  AuthShell,
  BrandPanel,
  SubmitButton,
  useAuthForm,
} from '@/components/auth';
import { requestPasswordReset } from '@/modules/auth/authApi';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
});

type Values = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  const form = useAuthForm<Values>({
    schema,
    initialValues: { email: '' },
    onSubmit: async (values) => {
      await requestPasswordReset(values.email);
      setSent(true);
    },
  });

  return (
    <AuthShell
      brand={
        <BrandPanel
          kicker="Account recovery"
          headline="Reset your password securely."
          subhead="We will email you a one-time link. The link expires after 30 minutes."
          bullets={[
            'Links are single-use for your security',
            'No account enumeration — same response either way',
            'Check spam if you do not see the email',
          ]}
        />
      }
    >
      <AuthFormCard
        title="Forgot password"
        subtitle="Enter the email associated with your account."
      >
        {sent ? (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            If an account exists for that email, we sent a reset link. Check your inbox.
          </p>
        ) : (
          <form onSubmit={form.handleSubmit} className="space-y-5" noValidate>
            {form.formError ? (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                {form.formError}
              </p>
            ) : null}
            <AuthField
              label="Email"
              type="email"
              autoComplete="email"
              value={form.values.email}
              onChange={form.onChange('email')}
              onBlur={form.onBlur('email')}
              error={form.showError('email')}
              disabled={form.isSubmitting}
            />
            <SubmitButton loading={form.isSubmitting}>Send reset link</SubmitButton>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
            Back to login
          </Link>
        </p>
      </AuthFormCard>
    </AuthShell>
  );
}
