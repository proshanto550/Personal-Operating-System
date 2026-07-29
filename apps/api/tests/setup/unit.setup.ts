/**
 * Vitest unit-test setup.
 * Loaded before any unit test runs.
 * - Mocks env so tests don't depend on real env files.
 */
import { vi } from 'vitest';

vi.mock('@/config/env', () => ({
  env: {
    NODE_ENV: 'test',
    PORT: 0,
    DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    REDIS_URL: 'redis://localhost:6379',
    JWT_ACCESS_SECRET: 'test-access-secret',
    JWT_REFRESH_SECRET: 'test-refresh-secret',
    JWT_ACCESS_EXPIRES_IN: '15m',
    JWT_REFRESH_EXPIRES_IN: '30d',
    BCRYPT_COST: 4,
    CORS_ORIGINS: ['http://localhost:5173'],
    RATE_LIMIT_AUTH_MAX: 1000,
    RATE_LIMIT_AI_MAX: 1000,
    RATE_LIMIT_WINDOW_MS: 60_000,
    LOG_LEVEL: 'silent',
    SWAGGER_ENABLED: false,
    LLM_PROVIDER: 'mock',
    LLM_API_KEY: '',
  },
  isProd: false,
  isTest: true,
  isDev: false,
}));
