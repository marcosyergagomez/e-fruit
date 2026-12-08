/**
 * Signed guest key unit tests. Callers: pnpm --filter @e-fruit/api test.
 * Module under test: guest-key.ts. No DB. User: "Corrige todo para mejorarlo"
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { issueGuestKey, isValidGuestKey } from './guest-key.js';

describe('guest-key', () => {
  it('issues a signed key that validates', () => {
    const key = issueGuestKey();
    assert.equal(isValidGuestKey(key), true);
  });

  it('rejects unsigned uuid and tampered keys', () => {
    assert.equal(isValidGuestKey('not-a-key'), false);
    assert.equal(isValidGuestKey('00000000-0000-4000-8000-000000000000'), false);
    const key = issueGuestKey();
    assert.equal(isValidGuestKey(`${key}x`), false);
  });
});
