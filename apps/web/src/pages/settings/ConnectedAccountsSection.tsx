import { useState } from 'react';
import { SettingsSection } from '@/components/settings';
import { cna } from '@/lib/cna';

type Provider = {
  id: string;
  name: string;
  description: string;
  glyph: React.ReactNode;
  tint: string;
  connected: boolean;
};

const PROVIDERS: Provider[] = [
  {
    id: 'google',
    name: 'Google',
    description: 'Sign in faster and sync your calendar.',
    tint: 'bg-gradient-to-br from-rose-500 to-amber-500',
    connected: true,
    glyph: <BrandG text="G" />,
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Import coding projects and link commits.',
    tint: 'bg-gradient-to-br from-slate-700 to-slate-900',
    connected: false,
    glyph: <BrandG text="⌘" />,
  },
  {
    id: 'apple',
    name: 'Apple',
    description: 'Single sign-on with Apple ID.',
    tint: 'bg-gradient-to-br from-slate-500 to-slate-800',
    connected: false,
    glyph: <BrandG text="" />,
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    description: 'Single sign-on with your work account.',
    tint: 'bg-gradient-to-br from-sky-500 to-blue-700',
    connected: false,
    glyph: <BrandG text="M" />,
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Two-way sync with Notion databases.',
    tint: 'bg-gradient-to-br from-neutral-700 to-neutral-900',
    connected: false,
    glyph: <BrandG text="N" />,
  },
  {
    id: 'linear',
    name: 'Linear',
    description: 'Import issues and projects.',
    tint: 'bg-gradient-to-br from-indigo-500 to-violet-700',
    connected: false,
    glyph: <BrandG text="L" />,
  },
];

/**
 * ConnectedAccountsSection — third-party providers with connect / disconnect.
 */
export function ConnectedAccountsSection() {
  const [accounts, setAccounts] = useState(PROVIDERS);

  const toggle = (id: string) => {
    setAccounts((curr) =>
      curr.map((a) => (a.id === id ? { ...a, connected: !a.connected } : a)),
    );
  };

  return (
    <SettingsSection
      id="connected"
      title="Connected accounts"
      description="Sign in faster and sync data with the services you already use."
    >
      <div className="divide-y divide-slate-200/70 rounded-xl border border-slate-200/70 dark:divide-slate-800 dark:border-slate-800">
        {accounts.map((a) => (
          <div
            key={a.id}
            className="flex items-center justify-between gap-4 p-4"
          >
            <div className="flex items-center gap-3">
              <div
                className={cna(
                  'flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-elevated',
                  a.tint,
                )}
                aria-hidden
              >
                {a.glyph}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {a.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {a.description}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggle(a.id)}
              className={cna(
                'rounded-xl px-4 py-2 text-sm font-semibold shadow-elevated transition',
                a.connected
                  ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  : 'bg-gradient-to-r from-brand-600 via-brand-700 to-indigo-800 text-white hover:shadow-glow',
              )}
            >
              {a.connected ? 'Disconnect' : 'Connect'}
            </button>
          </div>
        ))}
      </div>
    </SettingsSection>
  );
}

function BrandG({ text }: { text: string }) {
  return <span className="text-lg font-bold leading-none">{text}</span>;
}
