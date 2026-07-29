# `@personal-os/api`

The Personal OS backend API — Node.js + Express + TypeScript + Prisma + PostgreSQL.

> **Status:** initial scaffolding only. Business logic will land module-by-module; see [../../ARCHITECTURE.md](../../ARCHITECTURE.md).

## Folder layout

```
apps/api/
├── prisma/                  # Prisma schema, migrations, seed
│   └── schema.prisma
├── src/
│   ├── server.ts            # Process entrypoint
│   ├── app.ts               # Express composition root
│   ├── config/              # Env loader, runtime constants
│   ├── modules/             # Feature modules (controllers/services/schemas/repositories)
│   ├── shared/              # Cross-cutting (db, queue, ai, middleware, errors, utils)
│   ├── types/               # Ambient typings
│   ├── utils/               # Pure helpers
│   └── workers/             # Background workers (BullMQ consumers)
└── tests/                   # Unit, integration, contract tests
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Watch mode with `tsx`. |
| `npm run build` | Compile TypeScript to `dist/`. |
| `npm start` | Run compiled server. |
| `npm run typecheck` | TS-only check. |
| `npm run lint` | ESLint. |
| `npm test` | Vitest run. |
| `npm run prisma:migrate` | Generate + apply migration (dev). |
| `npm run prisma:deploy` | Apply migrations (prod). |
| `npm run prisma:studio` | Open Prisma Studio. |
