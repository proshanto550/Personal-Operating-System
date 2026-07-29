import { Link, useNavigate } from 'react-router-dom';
import {
  AuthCheckbox,
  AuthField,
  AuthFormCard,
  AuthShell,
  BrandPanel,
  Divider,
  OAuthButtons,
  PasswordStrength,
  SubmitButton,
  useAuthForm,
} from '@/components/auth';
import {
  signupSchema,
  signup,
  type SignupValues,
  startOAuth,
} from '@/modules/auth/authApi';

const initialValues: SignupValues = {
  name: '',
  email: '',
  password: '',
  confirm: '',
  accept: false as unknown as true, // narrowed to true by zod
};

export function SignupPage() {
  const navigate = useNavigate();
  const form = useAuthForm<SignupValues>({
    schema: signupSchema,
    initialValues,
    onSubmit: async (values) => {
      await signup(values);
      navigate('/dashboard', { replace: true });
    },
  });

  return (
    <AuthShell
      brand={
        <BrandPanel
          kicker="Free during early access"
          headline="One operating system for your whole life."
          subhead="Bring your goals, habits, calendar, money, and notes into a single, focused workspace — and finally feel in control."
          bullets={[
            'No credit card required — ever',
            'Encrypted at rest with per-user keys',
            'Cancel anytime, export everything',
          ]}
        />
      }
    >
      <AuthFormCard
        title="Create your account"
        subtitle={
          <>
            Already a member?{' '}
            <Link
              to="/login"
              className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Sign in
            </Link>
          </>
        }
        footer={
          <span>
            We&apos;ll never share your data. By creating an account you agree to our{' '}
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

          <Divider label="or sign up with email" />

          <AuthField
            label="Full name"
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Ada Lovelace"
            value={String(form.values.name)}
            onChange={form.onChange('name')}
            onBlur={form.onBlur('name')}
            error={form.showError('name')}
            leftAddon={<UserIcon />}
          />

          <AuthField
            label="Work email"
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

          <div>
            <AuthField
              label="Password"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={String(form.values.password)}
              onChange={form.onChange('password')}
              onBlur={form.onBlur('password')}
              error={form.showError('password')}
              hint="At least 8 characters. Mix letters, numbers, and symbols for the best security."
              leftAddon={<LockIcon />}
            />
            <div className="mt-2.5">
              <PasswordStrength password={String(form.values.password)} />
            </div>
          </div>

          <AuthField
            label="Confirm password"
            type="password"
            name="confirm"
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={String(form.values.confirm)}
            onChange={form.onChange('confirm')}
            onBlur={form.onBlur('confirm')}
            error={form.showError('confirm')}
            leftAddon={<ShieldIcon />}
          />

          <div className="pt-1">
            <AuthCheckbox
              name="accept"
              checked={Boolean(form.values.accept)}
              onChange={form.onChange('accept')}
              label={
                <span>
                  I agree to the{' '}
                  <Link
                    to="/legal/terms"
                    className="font-medium text-brand-600 hover:underline dark:text-brand-400"
                  >
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link
                    to="/legal/privacy"
                    className="font-medium text-brand-600 hover:underline dark:text-brand-400"
                  >
                    Privacy Policy
                  </Link>
                </span>
              }
            />
            {form.showError('accept') && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {form.showError('accept')}
              </p>
            )}
          </div>

          <SubmitButton
            type="submit"
            loading={form.isSubmitting}
            loadingLabel="Creating your account…"
          >
            Create account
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

function UserIcon() {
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
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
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

function ShieldIcon() {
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
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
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