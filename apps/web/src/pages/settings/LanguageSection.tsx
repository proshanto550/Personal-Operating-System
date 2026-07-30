import { useState } from 'react';
import { SettingsSection } from '@/components/settings';

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)', native: 'English' },
  { code: 'en-GB', label: 'English (UK)', native: 'English' },
  { code: 'bn-BD', label: 'Bangla', native: 'বাংলা' },
  { code: 'hi-IN', label: 'Hindi', native: 'हिन्दी' },
  { code: 'es-ES', label: 'Spanish', native: 'Español' },
  { code: 'fr-FR', label: 'French', native: 'Français' },
  { code: 'de-DE', label: 'German', native: 'Deutsch' },
  { code: 'ja-JP', label: 'Japanese', native: '日本語' },
  { code: 'zh-CN', label: 'Simplified Chinese', native: '简体中文' },
  { code: 'ar-SA', label: 'Arabic', native: 'العربية' },
  { code: 'pt-BR', label: 'Portuguese (BR)', native: 'Português' },
  { code: 'ru-RU', label: 'Russian', native: 'Русский' },
];

/**
 * LanguageSection — interface language + date format + number format.
 */
export function LanguageSection() {
  const [lang, setLang] = useState('en-US');
  const [dateFmt, setDateFmt] = useState('MMM D, YYYY');
  const [numFmt, setNumFmt] = useState('1,234.56');

  return (
    <SettingsSection
      id="language"
      title="Language"
      description="Interface language and regional formatting."
    >
      <div className="space-y-5">
        <div>
          <label
            htmlFor="lang-select"
            className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Language
          </label>
          <select
            id="lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label} — {l.native}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            More languages coming soon. Want to help translate?{' '}
            <a className="text-brand-600 hover:underline dark:text-brand-400" href="#">
              Join the translation team
            </a>
            .
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="date-fmt"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Date format
            </label>
            <select
              id="date-fmt"
              value={dateFmt}
              onChange={(e) => setDateFmt(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="MMM D, YYYY">Mar 5, 2026</option>
              <option value="D MMM YYYY">5 Mar 2026</option>
              <option value="YYYY-MM-DD">2026-03-05</option>
              <option value="DD/MM/YYYY">05/03/2026</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="num-fmt"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Number format
            </label>
            <select
              id="num-fmt"
              value={numFmt}
              onChange={(e) => setNumFmt(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="1,234.56">1,234.56 (US)</option>
              <option value="1.234,56">1.234,56 (EU)</option>
              <option value="1 234,56">1 234,56 (FR)</option>
              <option value="1,234.56">1,234.56 (IN)</option>
            </select>
          </div>
        </div>
      </div>
    </SettingsSection>
  );
}
