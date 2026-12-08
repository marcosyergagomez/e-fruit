/**
 * Unit tests for in-memory rate limit middleware (Phase 1C).
 */
import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { Hono } from 'hono';
import { createRateLimit, resetRateLimitBuckets } from './rate-limit.js';

describe('createRateLimit', () => {
  beforeEach(() => {
    resetRateLimitBuckets();
  });

  it('allows requests under the max', async () => {
    const app = new Hono();
    app.use('*', createRateLimit({ keyPrefix: 'test', max: 3, windowMs: 60_000 }));
    app.get('/', (c) => c.json({ ok: true }));

    for (let i = 0; i < 3; i += 1) {
      const res = await app.request('/');
      assert.equal(res.status, 200);
    }
  });

  it('returns 429 after exceeding max', async () => {
    const app = new Hono();
    app.use('*', createRateLimit({ keyPrefix: 'test-over', max: 2, windowMs: 60_000 }));
    app.post('/', (c) => c.json({ ok: true }));

    assert.equal((await app.request('/', { method: 'POST' })).status, 200);
    assert.equal((await app.request('/', { method: 'POST' })).status, 200);
    const limited = await app.request('/', { method: 'POST' });
    assert.equal(limited.status, 429);
    const body = (await limited.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'RATE_LIMITED');
  });
});
