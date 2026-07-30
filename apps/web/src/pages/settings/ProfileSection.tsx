import { useState } from 'react';
import { SettingsSection, AvatarUploader } from '@/components/settings';

/**
 * ProfileSection — account-level identity: name, handle, email, bio, avatar.
 * Pure UI for now (no backend mutation wired up) — the form is local-state.
 */
export function ProfileSection() {
  const [name, setName] = useState('John Doe');
  const [handle, setHandle] = useState('johndoe');
  const [email, setEmail] = useState('john@example.com');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState<string | undefined>(undefined);
  const [saved, setSaved] = useState(false);

  const onSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <SettingsSection
      id="profile"
      title="Profile"
      description="This is what others see across your personal operating system."
      footer={
        <>
          <button
            type="button"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="profile-form"
            className="rounded-xl bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 px-4 py-2 text-sm font-semibold text-white shadow-elevated hover:shadow-glow"
          >
            {saved ? 'Saved ✓' : 'Save changes'}
          </button>
        </>
      }
    >
      <form id="profile-form" onSubmit={onSave} className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Avatar
          </label>
          <AvatarUploader
            src={avatar}
            name={name}
            onChange={(file) => {
              const reader = new FileReader();
              reader.onload = () => setAvatar(String(reader.result));
              reader.readAsDataURL(file);
            }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Display name"
            value={name}
            onChange={setName}
            placeholder="Your name"
            autoComplete="name"
          />
          <Field
            label="Handle"
            value={handle}
            onChange={setHandle}
            placeholder="@username"
            prefix="@"
          />
        </div>

        <Field
          label="Email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          type="email"
          autoComplete="email"
          hint="We'll send a confirmation email if you change it."
        />

        <div>
          <label
            htmlFor="profile-bio"
            className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Bio
          </label>
          <textarea
            id="profile-bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            maxLength={240}
            placeholder="A short intro about yourself."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {bio.length} / 240
          </p>
        </div>
      </form>
    </SettingsSection>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  hint?: string;
  prefix?: string;
};

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  autoComplete,
  hint,
  prefix,
}: FieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <div
        className={
          prefix
            ? 'flex items-stretch overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900'
            : undefined
        }
      >
        {prefix && (
          <span className="flex select-none items-center px-3 text-sm text-slate-500 dark:text-slate-400">
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={
            prefix
              ? 'w-full border-0 bg-transparent px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:text-slate-100'
              : 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
          }
        />
      </div>
      {hint && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
}
