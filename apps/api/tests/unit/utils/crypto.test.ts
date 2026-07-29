import { describe, expect, it } from 'vitest';
import { constantTimeEquals, generateOpaqueToken, sha256 } from '@/utils/crypto';

describe('crypto utils', () => {
  it('generates base64url-shaped opaque tokens', () => {
    const token = generateOpaqueToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(token.length).toBeGreaterThanOrEqual(43);
  });

  it('sha256 returns 64-char hex', () => {
    const h = sha256('hello');
    expect(h).toMatch(/^[a-f0-9]{64}$/);
  });

  it('constantTimeEquals is true for equal strings', () => {
    expect(constantTimeEquals('abc', 'abc')).toBe(true);
  });

  it('constantTimeEquals is false for differing strings', () => {
    expect(constantTimeEquals('abc', 'abd')).toBe(false);
    expect(constantTimeEquals('abc', 'abcd')).toBe(false);
  });
});
