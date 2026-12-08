/**
 * Unit tests for cart quantity rules and checkout empty-cart guard.
 * Callers: pnpm --filter @e-fruit/api test (Phase 1B).
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SaleMode } from '@e-fruit/shared';
import { calculateLinePrice } from './pricing-service.js';
import { isValidCartQuantity } from './cart-quantity.js';
import { assertCartHasItems } from './checkout-service.js';
import { ConflictError } from '../domain/errors.js';

describe('cart quantity validation', () => {
  it('accepts quantity on min/step grid', () => {
    assert.equal(
      isValidCartQuantity(1.5, { minQty: 0.5, stepQty: 0.5, maxQty: 5 }),
      true,
    );
  });

  it('rejects below min or off-step', () => {
    assert.equal(
      isValidCartQuantity(0.25, { minQty: 0.5, stepQty: 0.5, maxQty: null }),
      false,
    );
    assert.equal(
      isValidCartQuantity(1.1, { minQty: 1, stepQty: 0.5, maxQty: null }),
      false,
    );
  });

  it('rejects above max', () => {
    assert.equal(
      isValidCartQuantity(6, { minQty: 1, stepQty: 1, maxQty: 5 }),
      false,
    );
  });
});

describe('cart line calc (pricing)', () => {
  it('sums UNIT line in cents', () => {
    const line = calculateLinePrice({ saleMode: SaleMode.UNIT, priceCents: 199 }, 2);
    assert.equal(line.lineCents, 398);
    assert.equal(line.isEstimate, false);
  });

  it('marks WEIGHT as estimated', () => {
    const line = calculateLinePrice({ saleMode: SaleMode.WEIGHT, priceCents: 250 }, 1.2);
    assert.equal(line.lineCents, 300);
    assert.equal(line.isEstimate, true);
  });
});

describe('checkout empty cart guard', () => {
  it('throws ConflictError when empty', () => {
    assert.throws(() => assertCartHasItems(0), ConflictError);
  });

  it('allows non-empty cart', () => {
    assert.doesNotThrow(() => assertCartHasItems(1));
  });
});
