import { Link, useNavigate } from 'react-router-dom';
import {
  AuthCheckbox,
  AuthField,
  AuthFormCard,
  AuthShell,
  BrandPanel,
  Divider,
  OAuthButtons,
  SubmitButton,
  useAuthForm,
} from '@/components/auth';
import { loginSchema, login, type LoginValues, startOAuth } from '@/modules/auth/authApi';

const initialValues: LoginValues = {
  email: '',
  password: '',
  remember: false,
};

export function LoginPage() {
  const navigate = useNavigate();
  const form = useAuthForm<LoginValues>({
    schema: loginSchema,
    initialValues,
    onSubmit: async (values) => {
      // Persist "remember me" preference. (Token itself goes to memory
      // by default; this is a hook for the auth store to read later.)
      if (values.remember) {
        localStorage.setItem('pos:remember', '1');
      } else {
        localStorage.removeItem('pos:remember');
      }
      await login(values);
      navigate('/dashboard', { replace: true });
    },
  });

  return (
    <AuthShell
      brand={
        <BrandPanel
          kicker="Welcome back"
          headline="One calm workspace for the whole you."
          subhead="Pick up exactly where you left off — goals, habits, calendar, finances, and notes, all in sync."
          bullets={[
            'Cross-device sync with end-to-end encryption',
            'Smart daily plan that adapts to your energy',
            'No ads. No data selling. Ever.',
          ]}
        />
      }
    >
      <AuthFormCard
        title="Sign in to Personal OS"
        subtitle={
          <>
            New here?{' '}
            <Link
              to="/signup"
              className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Create a free account
            </Link>
          </>
        }
        footer={
          <span>
            Protected by industry-grade encryption. By signing in you agree to our{' '}
            <Link
              to="/legal/terms"
              className="font-medium text-slate-700 hover:underline dark:text-slate-300"
            >
              Terms
            </Link>{' '}
            and{' '}
            <Link
              to="/legal/privacy"
              className="font-medium text-slate-700 hover:underline dark:text-slate-300"
            >
              Privacy Policy
            </Link>
            .
          </span>
        }
      >
        <form noValidate onSubmit={form.handleSubmit} className="space-y-4">
          {form.formError && <FormBanner message={form.formError} />}

          <OAuthButtons onSelect={startOAuth} />

          <Divider label="or sign in with email" />

          <AuthField
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@workmail.com"
            value={String(form.values.email)}
            onChange={form.onChange('email')}
            onBlur={form.onBlur('email')}
            error={form.showError('email')}
            leftAddon={<MailIcon />}
          />

          <AuthField
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={String(form.values.password)}
            onChange={form.onChange('password')}
            onBlur={form.onBlur('password')}
            error={form.showError('password')}
            leftAddon={<LockIcon />}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <AuthCheckbox
              name="remember"
              checked={Boolean(form.values.remember)}
              onChange={form.onChange('remember')}
              label="Remember me"
            />
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-brand-600 hover:underline focus-ring dark:text-brand-400"
            >
              Forgot password?
            </Link>
          </div>

          <SubmitButton
            type="submit"
            loading={form.isSubmitting}
            loadingLabel="Signing you in…"
          >
            Sign in
            <ArrowRightIcon />
          </SubmitButton>
        </form>
      </AuthFormCard>
    </AuthShell>
  );
}

function FormBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50/80 p-3 text-sm text-rose-700 backdrop-blur-sm dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mt-0.5 h-4 w-4 shrink-0"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

function MailIcon() {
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
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function LockIcon() {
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
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function ArrowRightIcon() {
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
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}