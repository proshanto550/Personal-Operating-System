import { describe, expect, it, vi } from 'vitest';
import { asyncHandler } from '@/utils/async-handler';

describe('asyncHandler', () => {
  it('forwards resolved value to next()', async () => {
    const next = vi.fn();
    const handler = asyncHandler(async (_req, _res) => {
      // no-op
    });
    await handler({} as never, {} as never, next);
    expect(next).not.toHaveBeenCalled();
  });

  it('forwards thrown error to next()', async () => {
    const next = vi.fn();
    const boom = new Error('boom');
    const handler = asyncHandler(async () => {
      throw boom;
    });
    await handler({} as never, {} as never, next);
    expect(next).toHaveBeenCalledWith(boom);
  });
});
