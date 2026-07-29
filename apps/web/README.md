# Personal OS — Web

Frontend for Personal OS. React + Vite + TypeScript + Tailwind + React Router + React Query.

## Stack

- **Vite** — bundler / dev server
- **React 18** — UI runtime
- **TypeScript** (strict) — type safety
- **Tailwind CSS** — design tokens, theming via `tailwind.config.ts`
- **React Router 6** — client routing
- **TanStack Query (React Query)** — server-state cache
- **Axios** — HTTP client (`src/lib/http.ts`)

## Folder layout

```
src/
├── App.tsx              # top-level providers + routes
├── main.tsx             # entry; mounts <App />
├── components/
│   ├── layout/          # PublicLayout, RootErrorBoundary
│   └── primitives/      # Button, Input, Card, Spinner, Badge, EmptyState
├── lib/
│   ├── cna.ts           # class-name helper (clsx + tailwind-merge)
│   ├── env.ts           # typed Vite env access
│   ├── errors.ts        # ApiError + RFC 7807 problem type
│   ├── http.ts          # axios instance + interceptors
│   └── query-client.ts  # React Query client
├── pages/               # route components
└── styles/index.css     # tailwind layers + base
```

## Scripts

```bash
npm run dev        # vite dev server (http://localhost:5173)
npm run build      # tsc + vite build → dist/
npm run preview    # serve the production build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

## Environment

Copy `.env.example` to `.env.local` and fill in:

| Var                   | Required | Description                       |
|-----------------------|----------|-----------------------------------|
| `VITE_API_BASE_URL`   | yes      | Backend API base (no trailing /)  |
| `VITE_APP_URL`        | no       | Public app URL for email links    |
| `VITE_SENTRY_DSN`     | no       | Browser error reporting           |

## Status

Foundation only. Public landing + sign-in placeholder + 404 + global error boundary. **No dashboards yet** — module pages land in their respective M1+ milestones.
