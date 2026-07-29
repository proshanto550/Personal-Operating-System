import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * Crypto helpers (token generation, hashing).
 * Implementation deferred.
 */
export const generateOpaqueToken = (bytes: number = 32): string => {
  return randomBytes(bytes).toString('base64url');
};

export const sha256 = (input: string): string => {
  return createHash('sha256').update(input).digest('hex');
};

export const constantTimeEquals = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
};