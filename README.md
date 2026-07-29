# Personal OS

> A digital life operating system for goals, habits, study, coding, finance, notes, projects, health, and AI-powered productivity analysis.

This repository is a **monorepo** managed with npm workspaces.

```
.
├── apps/
│   ├── api/                 # Node + Express + TypeScript backend (this package)
│   └── web/                 # React + Vite + Tailwind frontend (added later)
├── packages/
│   └── shared/              # Shared Zod schemas + TS types (added later)
├── docs/
│   ├── ARCHITECTURE.md      # System architecture
│   └── DATABASE.md          # Database design
└── infrastructure/          # Docker / terraform (added later)
```

## Quick start

```bash
# Install all workspace dependencies
npm install

# Run the API in dev mode
npm run dev

# Build / typecheck / test
npm run build
npm run typecheck
npm run test

# Prisma
npm run prisma:generate
npm run prisma:migrate
npm run prisma:studio
```

See `apps/api/README.md` for backend-specific details and `docs/ARCHITECTURE.md` for the overall system design.