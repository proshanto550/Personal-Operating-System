/**
 * Vitest integration-test setup (testcontainers).
 * Use cases: spin up real Postgres + Redis for end-to-end API tests.
 * Implementation deferred — only stubs provided.
 */
import { afterAll, beforeAll } from 'vitest';

// beforeAll: start testcontainers
// afterAll: tear them down + close app/prisma/redis
beforeAll(async () => {
  // Placeholder: spin up containers + apply migrations.
});
afterAll(async () => {
  // Placeholder.
});
