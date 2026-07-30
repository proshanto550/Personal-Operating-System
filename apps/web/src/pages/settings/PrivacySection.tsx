import { useState } from 'react';
import { SettingsSection, Toggle } from '@/components/settings';
import { cna } from '@/lib/cna';

type Visibility = 'public' | 'team' | 'private';
type Discover = { search: boolean; similarSuggestions: boolean };

/**
 * PrivacySection — profile visibility, telemetry, data export + deletion.
 */
export function PrivacySection() {
  const [visibility, setVisibility] = useState<Visibility>('team');
  const [activity, setActivity] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [personalization, setPersonalization] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [discover, setDiscover] = useState<Discover>({
    search: false,
    similarSuggestions: true,
  });

  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: { visibility },
      preferences: { activity, readReceipts, personalization, analytics },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pos-data-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <SettingsSection
      id="privacy"
      title="Privacy"
      description="What you share, what's stored, and how your data is used."
    >
      <div className="space-y-6">
        <div>
          <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            Profile visibility
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <VisibilityCard
              label="Public"
              description="Anyone with the link can view."
              active={visibility === 'public'}
              onClick={() => setVisibility('public')}
            />
            <VisibilityCard
              label="Team only"
              description="Visible inside your workspace."
              active={visibility === 'team'}
              onClick={() => setVisibility('team')}
            />
            <VisibilityCard
              label="Private"
              description="Only you can see this."
              active={visibility === 'private'}
              onClick={() => setVisibility('private')}
            />
          </div>
        </div>

        <div className="divide-y divide-slate-200/70 rounded-xl border border-slate-200/70 dark:divide-slate-800 dark:border-slate-800">
          <Row
            label="Show activity status"
            description="Let others see when you're online."
            checked={activity}
            onChange={setActivity}
          />
          <Row
            label="Read receipts"
            description="Let others know when you've read their messages."
            checked={readReceipts}
            onChange={setReadReceipts}
          />
          <Row
            label="Personalization"
            description="Use your activity to personalize suggestions."
            checked={personalization}
            onChange={setPersonalization}
          />
          <Row
            label="Anonymous analytics"
            description="Help us improve by sharing anonymous usage data."
            checked={analytics}
            onChange={setAnalytics}
          />
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            Discoverability
          </p>
          <div className="space-y-3">
            <Row
              label="Allow search engines to index my profile"
              description="Your public profile may appear in Google, Bing, etc."
              checked={discover.search}
              onChange={(v) => setDiscover((d) => ({ ...d, search: v }))}
            />
            <Row
              label="Suggest my profile to similar teammates"
              description="Based on overlap in projects and goals."
              checked={discover.similarSuggestions}
              onChange={(v) => setDiscover((d) => ({ ...d, similarSuggestions: v }))}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="font-medium text-slate-700 dark:text-slate-300">Your data</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Download a JSON export of everything stored under your account.
          </p>
          <button
            type="button"
            onClick={exportData}
            className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Export my data
          </button>
        </div>
      </div>
    </SettingsSection>
  );
}

type RowProps = {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
};

function Row({ label, description, checked, onChange }: RowProps) {
  return (
    <div className="flex items-start justify-between gap-4 p-4">
      <div>
        <p className="text-sm font-medium text-slate-900 dark:text-white">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} size="sm" label={label} />
    </div>
  );
}

type VisibilityCardProps = {
  label: string;
  description: string;
  active: boolean;
  onClick: () => void;
};

function VisibilityCard({ label, description, active, onClick }: VisibilityCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cna(
        'rounded-xl border-2 p-4 text-left transition',
        active
          ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20 dark:bg-brand-500/10'
          : 'border-slate-200 hover:border-slate-300 dark:border-slate-700',
      )}
    >
      <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{description}</p>
    </button>
  );
}
