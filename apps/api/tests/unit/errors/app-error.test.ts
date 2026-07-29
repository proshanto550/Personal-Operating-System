import { describe, expect, it } from 'vitest';
import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
  ValidationError,
} from '@/shared/errors';

describe('AppError hierarchy', () => {
  it('ValidationError → 400', () => {
    expect(new ValidationError('bad').status).toBe(400);
  });
  it('UnauthorizedError → 401', () => {
    expect(new UnauthorizedError('nope').status).toBe(401);
  });
  it('ForbiddenError → 403', () => {
    expect(new ForbiddenError('nope').status).toBe(403);
  });
  it('NotFoundError → 404', () => {
    expect(new NotFoundError('nope').status).toBe(404);
  });
  it('ConflictError → 409', () => {
    expect(new ConflictError('nope').status).toBe(409);
  });
  it('TooManyRequestsError → 429', () => {
    expect(new TooManyRequestsError('nope').status).toBe(429);
  });
  it('AppError is the base class', () => {
    expect(new ValidationError('x')).toBeInstanceOf(AppError);
  });
});
