import { Link } from 'react-router-dom';

const linkGroups: ReadonlyArray<{
  title: string;
  links: ReadonlyArray<{ to: string; label: string }>;
}> = [
  {
    title: 'Product',
    links: [
      { to: '/#features', label: 'Features' },
      { to: '/#pricing', label: 'Pricing' },
      { to: '/#about', label: 'About' },
      { to: '/changelog', label: 'Changelog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/#contact', label: 'Contact' },
      { to: '/blog', label: 'Blog' },
      { to: '/careers', label: 'Careers' },
      { to: '/press', label: 'Press' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { to: '/docs', label: 'Documentation' },
      { to: '/help', label: 'Help center' },
      { to: '/community', label: 'Community' },
      { to: '/status', label: 'Status' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/privacy', label: 'Privacy' },
      { to: '/terms', label: 'Terms' },
      { to: '/security', label: 'Security' },
      { to: '/cookies', label: 'Cookies' },
    ],
  },
];

const social = [
  { label: 'Twitter', href: 'https://twitter.com', path: 'M22 5.8c-.7.3-1.5.5-2.4.6.9-.5 1.5-1.3 1.8-2.3-.8.5-1.7.8-2.6 1-1.5-1.6-4-1.7-5.6-.2-1 .9-1.5 2.3-1.2 3.6C8.7 8.3 5.7 6.7 3.7 4 2.6 5.9 3.1 8.3 4.9 9.5c-.6 0-1.2-.2-1.8-.5 0 1.9 1.4 3.6 3.3 4-.6.2-1.2.2-1.8.1.5 1.6 2 2.7 3.8 2.8-1.5 1.2-3.3 1.8-5.1 1.8-.3 0-.6 0-1-.1 1.8 1.2 4 1.9 6.3 1.9 7.5 0 11.6-6.3 11.6-11.6v-.5c.8-.6 1.5-1.3 2-2.1z' },
  { label: 'GitHub', href: 'https://github.com', path: 'M12 2A10 10 0 0 0 8.84 21.5c.5.09.66-.22.66-.49v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.12-1.47-1.12-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.16.59.67.49A10 10 0 0 0 12 2z' },
  { label: 'LinkedIn', href: 'https://linkedin.com', path: 'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zM8.34 18.34V10.5H5.67v7.84h2.67zM7 9.34a1.55 1.55 0 1 0 0-3.1 1.55 1.55 0 0 0 0 3.1zm11.34 9V13.7c0-2.07-1.1-3.03-2.58-3.03-1.18 0-1.72.65-2.02 1.11V10.5h-2.66c.03.75 0 7.84 0 7.84h2.66v-4.38c0-.24.02-.47.09-.64.18-.47.61-.96 1.32-.96.93 0 1.3.71 1.3 1.76v4.22h2.66z' },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="container-prose py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6">
          {/* Brand */}
          <div className="col-span-2 md:col-span-2">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 text-sm font-bold text-white shadow-glow">
                P
              </span>
              <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                Personal OS
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-slate-600 dark:text-slate-400">
              One operating system for your whole life — goals, habits,
              calendar, finance, notes, projects, health, and reading,
              unified in one calm workspace.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {social.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={s.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-ring dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5"
                  >
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {linkGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {group.title}
              </h3>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <a
                      href={link.to}
                      className="text-sm text-slate-600 transition-colors hover:text-brand-600 focus-ring rounded dark:text-slate-400 dark:hover:text-brand-400"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Personal OS. All rights reserved.</span>
          <span className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            All systems operational
          </span>
        </div>
      </div>
    </footer>
  );
}