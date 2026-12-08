/**
 * Unit tests for order status machine + billed qty helpers.
 * Callers: pnpm --filter @e-fruit/api test. No DB.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { OrderStatus } from '@e-fruit/shared';
import {
  billedQuantity,
  canTransitionOrderStatus,
  isWeightStillEstimated,
} from './order-transitions.js';

describe('order transitions', () => {
  it('allows PAID → FULFILLING / CANCELLED', () => {
    assert.equal(canTransitionOrderStatus(OrderStatus.PAID, OrderStatus.FULFILLING), true);
    assert.equal(canTransitionOrderStatus(OrderStatus.PAID, OrderStatus.CANCELLED), true);
    assert.equal(canTransitionOrderStatus(OrderStatus.PAID, OrderStatus.COMPLETED), false);
  });

  it('allows FULFILLING → COMPLETED / CANCELLED', () => {
    assert.equal(canTransitionOrderStatus(OrderStatus.FULFILLING, OrderStatus.COMPLETED), true);
    assert.equal(canTransitionOrderStatus(OrderStatus.FULFILLING, OrderStatus.CANCELLED), true);
  });

  it('blocks transitions from terminal states', () => {
    assert.equal(canTransitionOrderStatus(OrderStatus.COMPLETED, OrderStatus.CANCELLED), false);
    assert.equal(canTransitionOrderStatus(OrderStatus.CANCELLED, OrderStatus.PAID), false);
  });
});

describe('billed quantity', () => {
  it('prefers fulfilledQuantity when set', () => {
    assert.equal(billedQuantity({ quantity: 1.2, fulfilledQuantity: 1.05 }), 1.05);
    assert.equal(billedQuantity({ quantity: 1.2, fulfilledQuantity: null }), 1.2);
  });

  it('marks WEIGHT as estimate until fulfilled', () => {
    assert.equal(
      isWeightStillEstimated({ saleMode: 'WEIGHT', fulfilledQuantity: null }),
      true,
    );
    assert.equal(
      isWeightStillEstimated({ saleMode: 'WEIGHT', fulfilledQuantity: 0.9 }),
      false,
    );
    assert.equal(
      isWeightStillEstimated({ saleMode: 'UNIT', fulfilledQuantity: null }),
      false,
    );
  });
});
