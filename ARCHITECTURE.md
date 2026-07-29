# Personal OS — Architecture Document

> **Document status:** Draft v1.0
> **Scope:** End-to-end architecture for the initial web release of Personal OS (SaaS, multi-tenant, AI-augmented personal life OS).
> **Audience:** Engineering team, product owner, future hires, investors/auditors.
> **Out of scope (initial release):** Native mobile apps, public API for third parties, on-prem deployments.

---

## 1. Product Vision & Architectural Goals

Personal OS is a **digital life operating system**: a single workspace where a user plans goals, tracks habits, studies, records coding progress, manages personal finance, captures notes, runs projects, logs health data, and receives AI-generated productivity analysis.

### 1.1 Non-negotiable architectural goals

| Goal | Why it matters |
| --- | --- |
| **Modularity** | Each life domain (goals, habits, finance…) is an independent module so they can evolve and be sold/isolated separately. |
| **Type safety end-to-end** | A bug in finance or health tracking is unacceptable; TypeScript + Zod across boundaries. |
| **Privacy & security by default** | Personal data is sensitive (health, finance). Encryption, least privilege, audited access. |
| **AI-first data model** | The schema must be analytics-friendly from day one so the AI analysis module is not an afterthought. |
| **Progressive enhancement** | The web app must be responsive, accessible (WCAG 2.1 AA), and progressively enhanced for offline/poor networks. |
| **Cloud-native, single-region first** | Start simple (one region, managed Postgres). Designed so we can scale horizontally without rewrites. |

### 1.2 Quality attributes (in priority order)

1. **Security & privacy** — data isolation, encryption, auditability.
2. **Reliability** — graceful degradation, retries, idempotent writes.
3. **Performance** — p95 page load < 2.5 s, p95 API < 300 ms.
4. **Maintainability** — clear module boundaries, ADRs, generated types.
5. **Scalability** — horizontal API, read replicas, background workers.
6. **Cost efficiency** — managed services, pay-per-use where possible.

---

## 2. High-Level System Overview

```
                       ┌──────────────────────────┐
                       │        Web Browser       │
                       │  (React SPA, PWA-ready)  │
                       └─────────────┬────────────┘
                                     │ HTTPS / JSON
                                     ▼
                       ┌──────────────────────────┐
                       │   Edge: CDN + WAF        │
                       │  (Cloudflare / Vercel)   │
                       └─────────────┬────────────┘
                                     │
                                     ▼
       ┌──────────────────────────────────────────────────────┐
       │                  API (Node + Express)                │
       │  Auth • Goals • Habits • Study • Coding • Finance    │
       │  Notes • Projects • Health • AI Insights • Webhooks  │
       └────────────┬───────────────────────────┬────────────┘
                    │                           │
        Prisma ORM  │                           │  Internal SDK
                    ▼                           ▼
        ┌────────────────────┐        ┌────────────────────┐
        │  PostgreSQL (RDS / │        │  Redis (cache +    │
        │  Neon / Supabase)  │        │  BullMQ queues)    │
        └────────────────────┘        └────────┬───────────┘
                                               │
                                               ▼
                                    ┌────────────────────┐
                                    │  AI Worker (Node)  │
                                    │  LLM calls,        │
                                    │  embeddings,       │
                                    │  report generation │
                                    └─────────┬──────────┘
                                              │
                                              ▼
                                    ┌────────────────────┐
                                    │  LLM Provider(s)   │
                                    │  (OpenAI / Anthropic│
                                    │   / local)         │
                                    └────────────────────┘

        Observability: Sentry (errors) • Pino → log sink • PostHog (product analytics)
```

The system is a **modular monolith** on day one: a single deployable API composed of clearly separated modules, with a separate worker process for AI jobs. This avoids premature microservices while keeping seams clean enough to extract services later.

---

## 3. Tech Stack & Justification

### 3.1 Frontend

| Choice | Role | Why this, not the alternative |
| --- | --- | --- |
| **React 18+** | UI library | Mature ecosystem, fits the team, plays well with React Query and Framer Motion. |
| **TypeScript (strict)** | Language | Required for safety in a personal-data app; shared types with backend. |
| **Vite** | Build tool | Faster dev loop than CRA; first-class TS and ESM; smaller prod bundles via Rollup. |
| **Tailwind CSS** | Styling | Utility-first fits a design system built from primitives (shadcn/Radix); fast to iterate. |
| **React Router v6+** | Routing | Data-router APIs (`loader`/`action`) align with React Query caching model. |
| **TanStack React Query** | Server state | Caching, retries, optimistic updates, background refetch — eliminates hand-rolled fetch logic. |
| **Axios** | HTTP client | Interceptors for auth, retry, request IDs; predictable error shape; isomorphic. |
| **Framer Motion** | Animation | Declarative, accessible, layout-aware animations for the OS feel. |
| **Zustand** | Client UI state | Tiny, no boilerplate; complements React Query without competing with it. |
| **React Hook Form + Zod** | Forms | Performant forms, schema reuse with the backend (single source of truth). |
| **Recharts / Visx** | Charts | For analytics dashboards (habit streaks, finance trends, coding velocity). |
| **Radix UI / shadcn** | Component primitives | Accessible, unstyled; Tailwind-friendly. |
| **Vitest + Testing Library + Playwright** | Testing | Unit, component, end-to-end. |

### 3.2 Backend

| Choice | Role | Why this, not the alternative |
| --- | --- | --- |
| **Node.js 20 LTS** | Runtime | Async I/O ideal for API + AI orchestration; single language across web/api/worker. |
| **Express 4 (with `express-async-errors`)** | HTTP framework | Simple, well-known, easy to layer; faster to ship than Nest for a small team; structured via modules. |
| **TypeScript** | Language | Shared types via a `packages/shared` workspace. |
| **Prisma ORM** | Data access | Type-safe queries, migrations, schema-as-source-of-truth, plays well with Postgres features (JSONB, enums, partial indexes). |
| **PostgreSQL 16** | Primary database | Relational integrity for finance/health/goals; JSONB for flexible AI feature storage; mature managed hosting. |
| **JWT (access) + opaque refresh tokens** | Auth | Stateless access validation; revocable refresh tokens stored server-side. |
| **Bcrypt (cost 12)** | Password hashing | Industry standard, well-audited; chosen over Argon2 for ecosystem familiarity (Argon2 remains an option to revisit). |
| **Zod** | Validation | Runtime + compile-time schema; reused on the frontend. |
| **Helmet** | HTTP hardening | Sensible security headers by default. |
| **CORS + cookie config** | Cross-origin policy | Strict allow-list of frontend origins. |
| **express-rate-limit + Redis** | Rate limiting | Protects auth and AI endpoints; backed by shared Redis. |
| **Pino** | Logging | Structured JSON logs, low overhead, redacts PII. |
| **BullMQ + Redis** | Job queue | AI insight generation, weekly digests, exports. |
| **Sentry SDK** | Error tracking | Source maps, release tracking. |

### 3.3 Explicit non-choices (for now) and why

- **No Next.js / Remix** — The user requested Vite + React Router + Axios; SSR is not required for an authenticated dashboard and adds deploy complexity.
- **No tRPC** — Out of stack; Axios + a shared Zod schema in `packages/shared` give ~80% of the benefit with REST's tooling.
- **No GraphQL** — Module boundaries are stable; REST + OpenAPI is simpler for the initial team.
- **No microservices** — Modular monolith first; extract services only when justified by load or team boundaries.
- **No MongoDB** — Relational integrity matters for finance/health.

---

## 4. Repository & Folder Structure

A **monorepo with npm workspaces** to enable shared types, single CI pipeline, and atomic refactors across the stack.

```
personal-os/
│
├── apps/
│   ├── web/                          # React + Vite frontend
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── app/                  # App shell, router, providers
│   │   │   │   ├── App.tsx
│   │   │   │   ├── router.tsx
│   │   │   │   └── providers/        # Query, Auth, Theme, Toast
│   │   │   ├── modules/              # Feature modules (mirrors backend)
│   │   │   │   ├── auth/
│   │   │   │   ├── goals/
│   │   │   │   ├── habits/
│   │   │   │   ├── study/
│   │   │   │   ├── coding/
│   │   │   │   ├── finance/
│   │   │   │   ├── notes/
│   │   │   │   ├── projects/
│   │   │   │   ├── health/
│   │   │   │   └── insights/         # AI analysis dashboards
│   │   │   ├── shared/
│   │   │   │   ├── api/              # Axios client, interceptors
│   │   │   │   ├── ui/               # Design system primitives
│   │   │   │   ├── hooks/
│   │   │   │   ├── lib/
│   │   │   │   └── stores/           # Zustand stores
│   │   │   ├── styles/               # Tailwind entry, globals
│   │   │   └── main.tsx
│   │   ├── tests/                    # Playwright e2e
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── api/                          # Express backend
│       ├── src/
│       │   ├── server.ts             # Process entrypoint
│       │   ├── app.ts                # Express composition root
│       │   ├── config/               # Env loader (Zod-validated)
│       │   ├── modules/              # Feature modules (mirror web/)
│       │   │   ├── auth/
│       │   │   │   ├── auth.routes.ts
│       │   │   │   ├── auth.controller.ts
│       │   │   │   ├── auth.service.ts
│       │   │   │   ├── auth.schema.ts
│       │   │   │   └── auth.repository.ts
│       │   │   ├── goals/
│       │   │   ├── habits/
│       │   │   ├── study/
│       │   │   ├── coding/
│       │   │   ├── finance/
│       │   │   ├── notes/
│       │   │   ├── projects/
│       │   │   ├── health/
│       │   │   └── insights/
│       │   ├── shared/
│       │   │   ├── middleware/       # auth, rateLimit, errorHandler, requestId
│       │   │   ├── errors/           # AppError hierarchy
│       │   │   ├── db/               # Prisma client, extensions
│       │   │   ├── queue/            # BullMQ producers
│       │   │   ├── ai/               # LLM client adapters
│       │   │   └── utils/
│       │   └── workers/
│       │       └── insights.worker.ts
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts
│       ├── tests/                    # Integration + unit
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   ├── shared/                       # Cross-cutting TS types + Zod schemas
│   │   ├── src/
│   │   │   ├── schemas/              # Goal, Habit, Transaction, ...
│   │   │   ├── types/
│   │   │   └── index.ts
│   │   └── package.json
│   └── eslint-config/                # Shared lint config
│
├── infrastructure/
│   ├── docker/
│   │   ├── web.Dockerfile
│   │   └── api.Dockerfile
│   ├── compose/
│   │   └── docker-compose.dev.yml    # Postgres + Redis + Mailhog
│   └── terraform/                    # Future: AWS baseline
│
├── docs/
│   ├── ARCHITECTURE.md               # This document
│   ├── adr/                          # Architecture Decision Records
│   ├── api/                          # Generated OpenAPI
│   └── runbooks/
│
├── .github/
│   └── workflows/                    # CI/CD pipelines
│
├── package.json                      # Workspace root
├── pnpm-workspace.yaml | package.json (workspaces)
├── tsconfig.base.json
├── .editorconfig
├── .nvmrc
├── .gitignore
├── .env.example
└── README.md
```

### 4.1 Module conventions (both web & api)

Each module follows the same internal shape so contributors always know where to look:

```
modules/<feature>/
├── <feature>.routes.ts       # Route registration
├── <feature>.controller.ts   # HTTP boundary: parse → service → respond
├── <feature>.service.ts      # Business rules, orchestration
├── <feature>.schema.ts       # Zod request/response schemas
├── <feature>.repository.ts   # Prisma data access (only place that touches DB)
└── <feature>.types.ts        # Internal types
```

Rules of the road:
- Controllers never call Prisma directly.
- Repositories never call external services.
- Services own all business rules and authorization checks.
- Schemas are the single source of truth for input/output shape.

---

## 5. Database Overview

PostgreSQL via Prisma. **Multi-tenant by `user_id`** at the row level (no shared rows across users). Every domain table has `user_id` and timestamps. Soft deletes are used for entities that the user may want to restore (notes, projects); hard deletes for transient logs.

### 5.1 Core entities (high level)

| Domain | Tables (logical) | Notes |
| --- | --- | --- |
| **Identity** | `User`, `RefreshToken`, `OAuthAccount`, `EmailVerification`, `PasswordReset` | User is the tenant root. |
| **Goals** | `Goal`, `GoalMilestone`, `GoalKeyResult` | OKR-style optional. |
| **Habits** | `Habit`, `HabitLog` | `HabitLog` is a time-series-friendly append-only table. |
| **Study** | `StudySubject`, `StudySession`, `StudyResource` | Sessions log duration + focus quality. |
| **Coding** | `CodingProfile`, `CodingRepo`, `CodingCommitLog`, `CodingProblem` | Commit logs ingested via webhooks/manual. |
| **Finance** | `Account`, `Category`, `Transaction`, `Budget`, `RecurringRule` | Money values stored as `numeric(19,4)` with currency code. |
| **Notes** | `Note`, `NoteTag`, `NoteLink` | Markdown body, full-text search via Postgres `tsvector`. |
| **Projects** | `Project`, `Task`, `TaskDependency` | Kanban: status, position, due date. |
| **Health** | `HealthEntry` (typed: sleep/workout/water/weight/mood) | JSONB for flexible metrics; typed via `entry_type`. |
| **AI** | `InsightReport`, `InsightItem`, `AiJob` | Stores generated analyses + provenance. |
| **Cross-cutting** | `AuditLog`, `Setting`, `Integration`, `Webhook` | Audit covers every write; settings per-user JSON. |

### 5.2 Schema principles

- **UUID primary keys** (`uuid v7`) for distributed friendliness and time-ordered indexes.
- **All timestamps `timestamptz`**; app layer normalizes to UTC.
- **Soft delete** via `deleted_at` on user-owned entities; hard delete for ephemeral data.
- **Per-row `user_id`** plus composite indexes on `(user_id, created_at desc)` for list queries.
- **JSONB** only for genuinely flexible payloads (settings, AI report outputs, varied health metrics).
- **Money** as `numeric` with explicit currency; never floats.
- **Enums** for stable status fields (`GoalStatus`, `TaskStatus`).
- **Partial indexes** for hot paths (e.g. `HabitLog` where `completed = true`).
- **Full-text search** on `Note` via generated `tsvector` column + GIN index.
- **Row-Level Security** (RLS) policy templates prepared in migrations so we can enforce DB-side isolation if/when we move to per-user DB roles.

### 5.3 Indexing strategy

- Composite indexes always lead with `user_id`.
- List endpoints are always `WHERE user_id = $1 ORDER BY created_at DESC` → supporting index `(user_id, created_at desc)`.
- Analytics queries (AI) target `created_at` ranges → `(user_id, created_at desc)` covers them.
- Finance queries often filter by `(user_id, account_id, date)` → dedicated composite index.
- `EXPLAIN ANALYZE` is part of every PR that adds a new query path.

---

## 6. Major Modules

Each module is a vertical slice: routes, service, schema, repository, plus a mirrored `web/modules/<feature>` UI slice.

| # | Module | Responsibility | Key entities | Notes |
| --- | --- | --- | --- | --- |
| 1 | **Auth & Identity** | Sign-up, sign-in, password reset, OAuth, sessions, RBAC. | `User`, `RefreshToken` | Foundation for all others. |
| 2 | **Goals** | Long/short-term goals, milestones, OKRs. | `Goal`, `GoalMilestone`, `GoalKeyResult` | Feeds AI insights. |
| 3 | **Habits** | Daily/weekly habits, streaks, completions. | `Habit`, `HabitLog` | Time-series; fast aggregate queries. |
| 4 | **Study** | Subjects, sessions, resources. | `StudySubject`, `StudySession`, `StudyResource` | Pairs with Pomodoro timer. |
| 5 | **Coding** | Repos, commit logs, problem-solving stats. | `CodingProfile`, `CodingRepo`, `CodingCommitLog`, `CodingProblem` | Integrates with GitHub OAuth. |
| 6 | **Finance** | Accounts, transactions, budgets, categories, recurring rules. | `Account`, `Transaction`, `Category`, `Budget` | Most security-sensitive module. |
| 7 | **Notes** | Markdown notes, tags, backlinks. | `Note`, `NoteTag`, `NoteLink` | Full-text search. |
| 8 | **Projects** | Projects, tasks, dependencies, Kanban board. | `Project`, `Task`, `TaskDependency` | Drag-and-drop UI on the web. |
| 9 | **Health** | Sleep, workouts, water, weight, mood. | `HealthEntry` | Typed entries, optional integrations. |
| 10 | **AI Insights** | Cross-module analytics, weekly digests, recommendations. | `InsightReport`, `InsightItem`, `AiJob` | Backed by BullMQ worker + LLM. |

### 6.1 Cross-module concerns

- **Notifications**: in-app + email; module-agnostic, owned by a `notifications` shared service.
- **Search**: cross-module search via Postgres full-text + tag indexes; later, Meilisearch if scale demands.
- **Exports**: per-module export to JSON/CSV; aggregate export (zip) for GDPR.
- **Integrations**: GitHub, Google Calendar, Strava, Plaid (finance) — abstracted behind an `integrations/` shared service.

---

## 7. API Structure

### 7.1 Conventions

- **Base path:** `/api/v1`
- **Style:** REST, JSON, snake_case for query params, camelCase for JSON bodies.
- **Versioning:** URI version. Breaking changes ship `/v2`; non-breaking additions extend `/v1`.
- **Content negotiation:** `application/json; charset=utf-8`.
- **Errors:** RFC 7807 `application/problem+json` with `type`, `title`, `status`, `detail`, `instance`, `code`, `errors[]` (Zod field issues).
- **Idempotency:** `Idempotency-Key` header on `POST` for create endpoints (notably finance).
- **Pagination:** cursor-based on lists (`?cursor=&limit=`); `next_cursor` and `has_more` returned.
- **Sorting:** `?sort=created_at:desc` (whitelisted fields per endpoint).
- **Filtering:** module-specific; documented per route.
- **Sparse fieldsets:** `?fields=id,title,status` to keep payloads small.
- **Rate limiting:** per IP and per user; stricter on auth and AI endpoints.
- **Request tracing:** every request gets `X-Request-Id` (echoed in response) for log correlation.

### 7.2 Endpoint map (representative)

| Method | Path | Purpose |
| --- | --- | --- |
| **Auth** | | |
| POST | `/api/v1/auth/register` | Create account |
| POST | `/api/v1/auth/login` | Email + password sign-in |
| POST | `/api/v1/auth/refresh` | Rotate refresh token |
| POST | `/api/v1/auth/logout` | Revoke refresh token |
| POST | `/api/v1/auth/forgot-password` | Start reset |
| POST | `/api/v1/auth/reset-password` | Complete reset |
| GET | `/api/v1/auth/me` | Current user profile |
| **Goals** | | |
| GET | `/api/v1/goals` | List goals |
| POST | `/api/v1/goals` | Create goal |
| GET | `/api/v1/goals/:id` | Read goal |
| PATCH | `/api/v1/goals/:id` | Update goal |
| DELETE | `/api/v1/goals/:id` | Soft-delete goal |
| POST | `/api/v1/goals/:id/milestones` | Add milestone |
| **Habits** | | |
| GET | `/api/v1/habits` | List habits |
| POST | `/api/v1/habits` | Create habit |
| POST | `/api/v1/habits/:id/logs` | Log a completion (today) |
| GET | `/api/v1/habits/:id/streak` | Streak stats |
| **Study** | | |
| GET/POST | `/api/v1/study/subjects` | CRUD-lite |
| POST | `/api/v1/study/sessions` | Log a study session |
| GET | `/api/v1/study/sessions` | List with date filters |
| **Coding** | | |
| GET | `/api/v1/coding/profile` | Aggregated stats |
| POST | `/api/v1/coding/repos` | Add tracked repo |
| POST | `/api/v1/integrations/github/webhook` | Ingest commits |
| **Finance** | | |
| GET/POST | `/api/v1/finance/accounts` | Manage accounts |
| GET/POST | `/api/v1/finance/transactions` | List + create (Idempotency-Key required) |
| GET/POST | `/api/v1/finance/categories` | Categories |
| GET/POST | `/api/v1/finance/budgets` | Budgets |
| **Notes** | | |
| GET | `/api/v1/notes?q=` | Full-text search |
| POST | `/api/v1/notes` | Create |
| PATCH | `/api/v1/notes/:id` | Update |
| **Projects** | | |
| GET/POST | `/api/v1/projects` | Projects |
| GET/POST | `/api/v1/projects/:id/tasks` | Tasks |
| PATCH | `/api/v1/tasks/:id` | Move/reassign (Kanban) |
| **Health** | | |
| POST | `/api/v1/health/entries` | Log typed entry |
| GET | `/api/v1/health/entries` | List (range filter) |
| **AI Insights** | | |
| POST | `/api/v1/insights/generate` | Enqueue an AI report (weekly digest, etc.) |
| GET | `/api/v1/insights` | List past reports |
| GET | `/api/v1/insights/:id` | Read report |
| POST | `/api/v1/insights/:id/feedback` | Thumbs up/down on an insight |
| **Webhooks** | | |
| POST | `/api/v1/webhooks/integrations/:provider` | Outbound source of truth for external systems |

### 7.3 Response envelope

Single-shape envelope keeps client code uniform:

```
{
  "data": <T | null>,
  "meta": { "requestId": "...", "pagination": { "nextCursor": "...", "hasMore": true } },
  "error": null
}
```

Errors return `data: null` plus an `error` block conforming to RFC 7807.

### 7.4 Documentation & contract testing

- **OpenAPI 3.1** generated from Zod schemas (`@asteasolutions/zod-to-openapi`).
- Hosted at `/api/v1/docs` (Swagger UI) in non-prod, private in prod.
- **Contract tests** in `apps/api/tests/contract` assert schema ↔ handler shape on every CI run.
- Frontend consumes the generated TS types from `packages/shared`.

---

## 8. Authentication & Authorization Flow

### 8.1 Token strategy

- **Access token:** short-lived (15 min) JWT, signed with HS256 or RS256, contains `sub`, `email`, `iat`, `exp`, `jti`, `role`. Sent via `Authorization: Bearer`.
- **Refresh token:** long-lived (30 days), **opaque random 256-bit string** stored hashed (SHA-256) server-side in `RefreshToken` with `user_id`, `expires_at`, `revoked_at`, `replaced_by_id`, `user_agent`, `ip`. Delivered to the client as an `httpOnly`, `Secure`, `SameSite=Lax` cookie scoped to `/api/v1/auth`.
- **Rotation:** every refresh issues a new refresh token and revokes the old one (token reuse detection → revoke entire session family and force re-login).
- **Logout:** revokes the current refresh token; client clears access token from memory.

### 8.2 Sign-up & sign-in

```
[Web]                     [API]                       [DB]
  │  POST /auth/register    │                           │
  │ ───────────────────────▶│  Zod validate             │
  │                         │  Bcrypt hash(pw)          │
  │                         │  INSERT User              │
  │                         │  INSERT RefreshToken      │
  │                         │  Set-Cookie: rt (httpOnly)│
  │ ◀───────────────────────│  201 { accessToken }      │
  │ store access (memory)   │                           │
```

Sign-in follows the same shape; failed login attempts are rate-limited per IP and email.

### 8.3 Middleware chain (per request)

1. `requestId` — attach `X-Request-Id`.
2. `helmet` — security headers.
3. `cors` — strict origin allow-list; credentials enabled.
4. `cookieParser` — parse refresh cookie.
5. `rateLimit` — token bucket per user/IP.
6. `authenticate` — verify access JWT (or accept public routes).
7. `authorize` — per-route policy check.
8. `validate(schema)` — Zod parse of body/params/query.
9. Controller → Service → Repository.
10. `errorHandler` — maps `AppError` → RFC 7807 response.

### 8.4 Authorization model

- **RBAC** baseline roles: `user`, `admin`, `superadmin`.
- **Resource-level checks** in services: every read/write enforces `user_id === resource.user_id` unless admin override.
- **Sharing** (future): per-resource ACL tables with `viewer`/`editor` roles; not in v1.
- **Admin endpoints** under `/api/v1/admin/*`, guarded by role middleware and audit-logged.

### 8.5 OAuth providers (v1.1+)

- GitHub (for coding module), Google (identity), Strava (health), Plaid (finance).
- Authorization Code + PKCE; refresh tokens encrypted at rest; same revoke/rotate semantics.

### 8.6 Account security features

- Password policy: min 12 chars, breached-password check (Have I Been Pwned API via k-anonymity).
- Email verification required before sensitive modules (finance, health) accept data.
- 2FA via TOTP (v1.1).
- Suspicious-login detection: new device/IP triggers email alert + temporary session invalidation.

---

## 9. State Management (Frontend)

A **deliberately minimal, layer-by-layer** approach to avoid Redux-style boilerplate.

### 9.1 Layers

| Layer | Tool | Responsibility |
| --- | --- | --- |
| **Server state** | TanStack React Query | All data fetched from the API: cache, retries, optimistic updates, background refetch, pagination state. |
| **Auth/session** | React Context + Axios interceptor | Single source of truth for the current user and access token (kept in memory). |
| **Cross-page UI state** | Zustand stores | Sidebar collapsed, active workspace, theme, command-palette state, draft buffers. |
| **Local component state** | `useState` / `useReducer` | Form drafts, modal toggles, transient UI. |
| **Form state** | React Hook Form + Zod resolver | Validation reusing the same schemas as the backend. |
| **URL state** | React Router search params | Filters, sort, pagination, active tab — shareable and back-button friendly. |

### 9.2 Patterns

- **One query per concern**: `useGoals`, `useHabitStreak(habitId)`, etc. Co-located with the module.
- **Mutations return updated data** where possible to avoid refetches; otherwise `invalidateQueries` on a narrow scope.
- **Optimistic updates** for cheap reversibility (task move, habit log toggle).
- **No global store for server data** — that is React Query's job.
- **Errors flow through a single boundary**: toast for transient, full-page error for fatal.
- **Persistence**: only UI preferences persist to `localStorage`; sensitive data never does.

### 9.3 Provider tree

`ErrorBoundary` → `QueryClientProvider` → `ThemeProvider` → `AuthProvider` → `NotificationsProvider` → `RouterProvider`.

---

## 10. Security Strategy

### 10.1 Defense in depth

| Layer | Control |
| --- | --- |
| **Network** | HTTPS-only, HSTS, WAF rules, DDoS protection at the edge. |
| **HTTP** | Helmet headers (CSP, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy). |
| **CORS** | Strict origin allow-list; credentials only for auth endpoints. |
| **Cookies** | `httpOnly`, `Secure`, `SameSite=Lax` for refresh tokens; `__Host-` prefix. |
| **CSRF** | Double-submit token for cookie-authenticated routes; same-site cookies as belt-and-suspenders. |
| **Input validation** | Zod at every API boundary; reject unknown fields; length caps. |
| **Output encoding** | React handles default XSS escaping; markdown rendered via sanitized renderer (`DOMPurify`/`rehype-sanitize`). |
| **SQL injection** | Prevented by Prisma parameterized queries; no raw SQL without review. |
| **Password hashing** | Bcrypt cost 12; per-user salt; pepper in env for defense in depth (optional). |
| **JWT** | Short-lived access tokens; refresh tokens are opaque, hashed, and rotated. |
| **Rate limiting** | Per-IP and per-user; tighter limits on `/auth/*` and `/insights/*`. |
| **Secrets** | Stored in the platform secret manager (AWS Secrets Manager / Doppler); never in env files in prod. |
| **Logging** | Pino with redactors for `password`, `token`, `authorization`, `cookie`. No PII in URLs. |
| **Audit log** | Every write (entity, actor, action, diff) recorded for sensitive modules (finance, auth, settings). |
| **Backups** | Daily automated Postgres backups; encrypted at rest; monthly restore drill. |
| **GDPR/CCPA** | Data export (zip per user) and hard-delete endpoints; consent banner for non-essential cookies. |

### 10.2 Threat model (top risks, initial release)

1. **Credential stuffing** → mitigated by rate limit + breached-password check.
2. **Session hijacking via XSS** → no inline scripts, strict CSP, no `localStorage` tokens.
3. **CSRF on cookie-auth endpoints** → double-submit token + SameSite=Lax.
4. **LLM prompt-injection leaking other users' data** → AI worker only receives the *requesting user's* data; outputs logged but redacted of other identifiers; downstream actions require user confirmation.
5. **PII leakage in logs** → redactors, review on every PR that adds a log line.
6. **Webhook spoofing** → HMAC signature verification per integration.

### 10.3 Compliance roadmap

- SOC 2 Type I (year 1), Type II (year 2).
- GDPR data processing agreement templates; DPIA for finance/health modules.
- Annual third-party pen test before public launch.

---

## 11. Observability & Operations

- **Errors:** Sentry on web and API with release tags tied to git SHA.
- **Logs:** Pino JSON logs shipped to a managed log sink (e.g., Logtail / CloudWatch); per-request `requestId` for tracing.
- **Metrics:** Prometheus client on API (request rate, latency, error rate, queue depth, DB pool); dashboards in Grafana.
- **Tracing:** OpenTelemetry SDK on API and worker; traces exported to a backend (Honeycomb/Tempo) once volume justifies it.
- **Product analytics:** PostHog (self-hostable), with feature flags.
- **Uptime:** status page; synthetic checks on `/api/v1/health`.
- **Runbooks:** in `docs/runbooks/` for DB failover, queue draining, AI provider outage.

---

## 12. Deployment Strategy

### 12.1 Environments

| Env | Purpose | Hosting |
| --- | --- | --- |
| **Local** | Dev with docker-compose (Postgres + Redis + Mailhog). | Docker |
| **Preview** | Per-PR ephemeral environments. | Vercel (web) + Fly.io/Render (API) |
| **Staging** | Mirrors prod, seeded with synthetic data. | Same as prod, smaller |
| **Production** | Live users. | See below |

### 12.2 Hosting (initial)

- **Web:** Vercel (or Cloudflare Pages). Edge CDN, instant cache invalidation, preview deploys per PR.
- **API:** Fly.io or Render for the first 6 months (simple, low-ops); containerized via Docker. Migration path to AWS ECS Fargate when scale demands.
- **Worker:** Same platform as API; separate process / service for AI jobs.
- **Postgres:** Neon (branching for previews) or Supabase; long-term move to AWS RDS Multi-AZ.
- **Redis:** Upstash (serverless) or Render Key Value; later Elasticache.
- **Object storage:** S3 (avatars, exports).
- **Email:** Postmark or Resend.
- **LLM provider:** abstracted behind an `LLMClient` interface; primary OpenAI, secondary Anthropic, optional local model fallback.

### 12.3 Containerization

- Multi-stage Dockerfiles for web and api; non-root user; health checks.
- Image registry: GitHub Container Registry (GHCR).
- Docker Compose for local dev parity.

### 12.4 CI/CD (GitHub Actions)

Pipelines:

1. **Lint + typecheck + test** on every PR (`pnpm test`, Vitest, Playwright smoke).
2. **Build images** on merge to `main`; tag with git SHA.
3. **Migrate staging** + deploy api/web.
4. **Smoke tests** against staging.
5. **Production deploy**: manual approval; blue/green for API; Vercel atomic deploy for web.
6. **Nightly**: dependency audit, Snyk scan, DB backup verification.

### 12.5 Release strategy

- **Trunk-based development** with short-lived feature branches.
- **Semantic versioning** for the API (`/api/v1`, `/v2`).
- **Feature flags** (PostHog) for risky AI features so we can disable without redeploy.
- **Migrations** are forward-only and backward-compatible (expand → migrate → contract).

---

## 13. Background Work & AI Analysis

The AI Insights module is the system’s differentiator and must not block user requests.

- **Trigger sources:** scheduled (weekly digest), user-initiated ("Analyze my week"), and event-driven (e.g., end of a goal period).
- **Queue:** BullMQ on Redis. Job types: `weekly_digest`, `goal_review`, `finance_review`, `health_review`, `ad_hoc_analysis`.
- **Worker process:** dedicated Node process (`apps/api` `worker` entrypoint) that consumes jobs, fetches the user's data via the same repository layer, builds a prompt with strict data scoping, calls the LLM client, validates the structured output via Zod, persists `InsightReport` + `InsightItem` rows.
- **Safety:** the worker only ever reads data for the `user_id` on the job; LLM inputs are token-budgeted; outputs are stored verbatim but redacted of cross-user identifiers; sensitive actions (e.g., "reduce budget by 20%") require explicit user confirmation before execution.
- **Cost controls:** per-user daily token quota; circuit breaker on provider errors; cache identical inputs by content hash for 24 h.
- **Observability:** job duration, success rate, token usage, cost per insight — all metrics.

---

## 14. Future Scalability

### 14.1 Near-term (0–50k MAU)

- Vertical scaling of Postgres + Redis.
- Read replica for analytics queries.
- Move AI jobs to dedicated worker fleet.
- Introduce Redis cache for hot endpoints (e.g., dashboard aggregates).

### 14.2 Mid-term (50k–500k MAU)

- **Carve out services** along module seams:
  - `InsightsService` (own DB + compute).
  - `FinanceService` (PCI-scoped environment).
  - `SearchService` (Meilisearch/Elastic).
- **Event bus** (NATS or Kafka) for cross-module reactions (e.g., a completed goal triggers an insights job).
- **Multi-region** with regional Postgres + cross-region replication; geo-routed by Cloudflare.
- **WebSockets** for real-time collaboration (shared projects, live habit tracking with family).

### 14.3 Long-term (500k+ MAU, enterprise)

- **Per-tenant database** option for enterprise customers.
- **Data lake** (Snowflake/BigQuery) for anonymized product analytics and model fine-tuning.
- **On-prem / VPC** deployment option for regulated customers.
- **Mobile apps** (React Native + the same `packages/shared` schemas).
- **Public API & SDK** with OAuth2 and per-key rate limits.
- **Plugin system** for third-party modules (Notion-style), sandboxed via a worker.

### 14.4 Scaling principles baked in from day one

- **Stateless API** behind a load balancer.
- **No in-process caches** of user data; rely on Redis.
- **Repositories are the only DB touchpoint** — easier to swap to read replicas.
- **Schemas are the contract** — refactors of internals don't break the API.
- **Background everything heavy** — endpoints stay fast and predictable.

---

## 15. Roadmap & Milestones

| Milestone | Deliverable |
| --- | --- |
| **M0 — Foundation** | Repo scaffold, CI/CD, Postgres + Redis locally, auth module end-to-end, base UI shell. |
| **M1 — Core daily loop** | Goals, Habits, Notes, Projects modules (CRUD + dashboards). |
| **M2 — Personal data** | Finance, Health, Study modules with charts and exports. |
| **M3 — Coding + integrations** | Coding module with GitHub OAuth + webhooks. |
| **M4 — AI insights v1** | Weekly digest, goal review, finance review. |
| **M5 — Polish & launch** | Onboarding, billing (Stripe), marketing site, observability hardening. |
| **M6 — Mobile + sharing** | React Native apps, project sharing, real-time. |

---

## 16. Open Questions & Risks

- **Billing model** — subscription vs. usage-based for AI insights? Decision needed before M5.
- **Plaid integration** for finance adds PCI-adjacent scope; alternative: manual CSV import.
- **Health data residency** — EU users may require EU storage; affects hosting choice.
- **LLM cost ceiling** — set a per-user monthly cap and degrade gracefully (e.g., summaries instead of full analysis).
- **Data portability** — define export schema early to avoid lock-in criticism.

---

## 17. Appendix

### 17.1 ADR index (to be written)

- ADR-0001: Modular monolith over microservices
- ADR-0002: PostgreSQL as the only primary store
- ADR-0003: JWT access + opaque refresh tokens
- ADR-0004: Monorepo with npm workspaces
- ADR-0005: REST over GraphQL/tRPC for v1
- ADR-0006: BullMQ for background jobs
- ADR-0007: React Query + Zustand for client state

### 17.2 Glossary

- **Tenant** — a single user account; no shared rows across tenants.
- **Insight** — an AI-generated observation or recommendation, persisted with provenance.
- **Module** — a vertical slice (UI + service + repository) for one product area.
- **Workspace** — a logical grouping of modules/projects for a user (future).

---

*End of document.*