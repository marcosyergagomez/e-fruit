/**
 * Demo password hashing (must match packages/db/prisma/seed.ts).
 * Callers: auth-service.ts. Not for production password storage.
 */
import { createHash, timingSafeEqual } from 'node:crypto';

export function demoPasswordHash(password: string): string {
  return createHash('sha256').update(`e-fruit-demo:${password}`).digest('hex');
}

export function demoPasswordMatches(password: string, storedHash: string): boolean {
  const computed = Buffer.from(demoPasswordHash(password));
  const stored = Buffer.from(storedHash);
  if (computed.length !== stored.length) return false;
  return timingSafeEqual(computed, stored);
}
