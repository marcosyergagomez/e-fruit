import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { MockEmailService } from './mock-email-service.js';

describe('MockEmailService', () => {
  let service: MockEmailService;

  beforeEach(() => {
    service = new MockEmailService();
  });

  it('stores order confirmation and lists newest first', () => {
    const first = service.sendOrderConfirmation({
      to: 'a@example.com',
      orderNumber: 'EF-1',
      accessToken: 'tok-1',
      totalCents: 100,
    });
    const second = service.sendOrderConfirmation({
      to: 'b@example.com',
      orderNumber: 'EF-2',
      accessToken: 'tok-2',
      totalCents: 200,
    });

    const listed = service.listSent();
    assert.equal(listed.length, 2);
    assert.equal(listed[0]!.id, second.id);
    assert.equal(listed[1]!.id, first.id);
    assert.equal(listed[0]!.template, 'order_confirmation');
    assert.equal(listed[0]!.payload.orderNumber, 'EF-2');
  });

  it('respects list limit and clear', () => {
    service.sendOrderConfirmation({
      to: 'a@example.com',
      orderNumber: 'EF-1',
      accessToken: 't',
      totalCents: 1,
    });
    service.sendOrderConfirmation({
      to: 'b@example.com',
      orderNumber: 'EF-2',
      accessToken: 't',
      totalCents: 2,
    });

    assert.equal(service.listSent(1).length, 1);
    service.clear();
    assert.equal(service.listSent().length, 0);
  });
});
