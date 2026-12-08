/**
 * Signed guest cart keys (HMAC). Callers: cart-service, guest-owner.
 * Prevents arbitrary client-chosen guestKey when AUTH_SECRET is configured.
 * User request: "Corrige todo para mejorarlo"
 */
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

function guestSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET is required to sign guest cart keys in production');
  }
  return 'dev-guest-secret';
}

export function issueGuestKey(): string {
  const id = randomUUID();
  const sig = createHmac('sha256', guestSecret()).update(id).digest('base64url').slice(0, 22);
  return `${id}.${sig}`;
}

export function isValidGuestKey(key: string): boolean {
  const trimmed = key.trim();
  const dot = trimmed.lastIndexOf('.');
  if (dot <= 0 || dot === trimmed.length - 1) return false;

  const id = trimmed.slice(0, dot);
  const sig = trimmed.slice(dot + 1);
  if (!id || !sig) return false;

  const expected = createHmac('sha256', guestSecret()).update(id).digest('base64url').slice(0, 22);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return timingSafeEqual(sigBuf, expBuf);
}
