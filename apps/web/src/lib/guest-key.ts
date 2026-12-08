/**
 * Guest cart key in localStorage (`e-fruit-guest-key`).
 * Callers: lib/api.ts (x-guest-key), /cart, /checkout client pages.
 * Phase 1B cart/checkout; no secrets. User: Implement Phase 1B… continue under their authorship.
 */
const STORAGE_KEY = 'e-fruit-guest-key';

export function getGuestKey(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(STORAGE_KEY);
}

export function setGuestKey(key: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, key);
}

export function clearGuestKey(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

/** Returns stored key only — API issues signed keys; do not invent unsigned UUIDs. */
export function ensureGuestKey(): string | null {
  return getGuestKey();
}
