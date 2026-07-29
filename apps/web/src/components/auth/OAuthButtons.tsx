import { cna } from '@/lib/cna';

type OAuthProvider = 'google' | 'github' | 'apple';

const providers: ReadonlyArray<{
  id: OAuthProvider;
  label: string;
  path: string;
}> = [
  {
    id: 'google',
    label: 'Google',
    path: 'M21.35 11.1H12v3.83h5.34c-.23 1.34-1.62 3.93-5.34 3.93-3.22 0-5.85-2.66-5.85-5.94s2.63-5.94 5.85-5.94c1.83 0 3.06.78 3.76 1.45l2.57-2.49C16.74 4.16 14.6 3.2 12 3.2 6.92 3.2 2.8 7.32 2.8 12.4s4.12 9.2 9.2 9.2c5.31 0 8.83-3.73 8.83-8.99 0-.6-.07-1.06-.16-1.51z',
  },
  {
    id: 'github',
    label: 'GitHub',
    path: 'M12 2A10 10 0 0 0 8.84 21.5c.5.09.66-.22.66-.49v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.12-1.47-1.12-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.16.59.67.49A10 10 0 0 0 12 2z',
  },
  {
    id: 'apple',
    label: 'Apple',
    path: 'M16.4 1.6c.1 1.1-.32 2.16-1.07 2.93-.75.77-1.94 1.36-3.04 1.27-.12-1.07.4-2.18 1.1-2.9.79-.81 2.08-1.4 3.01-1.3zM20.5 17.4c-.55 1.27-1.21 2.46-2 3.6-1.04 1.5-2.36 3.36-4.06 3.38-1.51.02-1.9-.98-3.96-.97-2.06.01-2.49 1-4 .97-1.7-.02-2.99-1.7-4.03-3.2C.43 18.66-.65 14.4 1.45 11.6c1.5-2 3.9-3.25 6.36-3.25 1.58 0 3.07.99 4.05.99.97 0 2.79-1.22 4.7-1.04.8.03 3.05.32 4.5 2.45-.12.07-2.69 1.55-2.66 4.62.03 3.66 3.21 4.88 3.27 4.9-.03.07-.51 1.74-1.67 3.43z',
  },
];

type OAuthButtonsProps = {
  onSelect?: (provider: OAuthProvider) => void;
};

/**
 * OAuthButtons — third-party sign-in row.
 * Renders 3 providers (Google, GitHub, Apple) in a responsive grid.
 */
export function OAuthButtons({ onSelect }: OAuthButtonsProps) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {providers.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onSelect?.(p.id)}
          className={cna(
            'group inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-white/80 px-3 text-sm font-medium text-slate-700 backdrop-blur-sm transition-all',
            'hover:-translate-y-0.5 hover:bg-white hover:shadow-sm focus-ring active:translate-y-0',
            'dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-900',
          )}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-4 w-4 text-slate-700 transition-transform group-hover:scale-110 dark:text-slate-200"
          >
            <path d={p.path} />
          </svg>
          <span className="hidden sm:inline">{p.label}</span>
        </button>
      ))}
    </div>
  );
}