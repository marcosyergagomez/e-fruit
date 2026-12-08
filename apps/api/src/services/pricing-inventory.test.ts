import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SaleMode } from '@e-fruit/shared';
import { calculateLinePrice } from './pricing-service.js';
import {
  getSellableQty,
  planFifoReservation,
  sortLotsFifo,
} from './inventory-service.js';

describe('pricing-service', () => {
  it('prices UNIT lines without estimate flag', () => {
    const result = calculateLinePrice(
      { saleMode: SaleMode.UNIT, priceCents: 45 },
      3,
    );
    assert.equal(result.lineCents, 135);
    assert.equal(result.isEstimate, false);
  });

  it('prices WEIGHT lines as estimate', () => {
    const result = calculateLinePrice(
      { saleMode: SaleMode.WEIGHT, priceCents: 320 },
      0.5,
    );
    assert.equal(result.lineCents, 160);
    assert.equal(result.isEstimate, true);
  });
});

describe('inventory FIFO sellable', () => {
  const lots = [
    { id: 'b', quantity: 10, reservedQuantity: 2, expiresAt: new Date('2026-04-01') },
    { id: 'a', quantity: 5, reservedQuantity: 0, expiresAt: new Date('2026-03-01') },
    { id: 'c', quantity: 8, reservedQuantity: 1, expiresAt: null },
  ];

  it('computes sellable as quantity - reservedQuantity', () => {
    assert.equal(getSellableQty(lots), 8 + 5 + 7);
  });

  it('sorts null expiresAt last', () => {
    const sorted = sortLotsFifo(lots);
    assert.deepEqual(
      sorted.map((l) => l.id),
      ['a', 'b', 'c'],
    );
  });

  it('allocates FIFO from earliest expiry', () => {
    const plan = planFifoReservation(lots, 6);
    assert.deepEqual(plan, [
      { lotId: 'a', quantity: 5 },
      { lotId: 'b', quantity: 1 },
    ]);
  });
});
