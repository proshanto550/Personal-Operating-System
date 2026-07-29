# Tests

Three suites, three setups:

| Folder | Setup file | Purpose |
| --- | --- | --- |
| `unit/` | `setup/unit.setup.ts` | Pure logic — no I/O. Mocks env + Prisma + Redis. |
| `integration/` | `setup/integration.setup.ts` | End-to-end HTTP tests against the real app, real Postgres + Redis (testcontainers). |
| `contract/` | `setup/contract.setup.ts` | Verifies API matches its OpenAPI spec (Pact / snapshot). |

## Scripts

```bash
pnpm --filter @personal-os/api test           # unit only
pnpm --filter @personal-os/api test:watch
pnpm --filter @personal-os/api test:coverage
```