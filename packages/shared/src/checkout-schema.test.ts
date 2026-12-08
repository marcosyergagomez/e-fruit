/**
 * Checkout body Zod validation (Phase 1C).
 * Callers: `pnpm --filter @e-fruit/shared test` (CI + local).
 * Schema: checkoutBodySchema.guestEmail (trim + email).
 * User: "Ensure guest checkout requires guestEmail with zod email".
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkoutBodySchema } from './schemas.js';

describe('checkoutBodySchema', () => {
  it('accepts a valid guestEmail', () => {
    const parsed = checkoutBodySchema.parse({ guestEmail: ' guest@example.com ' });
    assert.equal(parsed.guestEmail, 'guest@example.com');
  });

  it('rejects invalid email', () => {
    const result = checkoutBodySchema.safeParse({ guestEmail: 'not-an-email' });
    assert.equal(result.success, false);
  });

  it('allows omitting guestEmail (authenticated path)', () => {
    const parsed = checkoutBodySchema.parse({});
    assert.equal(parsed.guestEmail, undefined);
  });

  it('accepts optional idempotencyKey', () => {
    const parsed = checkoutBodySchema.parse({
      guestEmail: 'a@b.co',
      idempotencyKey: 'idem-12345678',
    });
    assert.equal(parsed.idempotencyKey, 'idem-12345678');
  });
});
