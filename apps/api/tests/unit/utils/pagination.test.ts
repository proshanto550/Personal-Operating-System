import { describe, expect, it } from 'vitest';
import { decodeCursor, encodeCursor } from '@/utils/pagination';

describe('pagination cursor', () => {
  it('round-trips an opaque cursor', () => {
    const original = 'eyJpZCI6IjEyMyJ9';
    const encoded = encodeCursor(original);
    const decoded = decodeCursor(encoded);
    expect(decoded).toBe(original);
  });
});
