/**
 * Checkout HTTP route. Callers: app.ts → /checkout.
 * Simulated payment only (Phase 1C); no real gateway.
 */
import { Hono } from 'hono';
import { ownerFromRequest } from '../lib/guest-owner.js';
import { createRateLimit } from '../middleware/rate-limit.js';
import { checkoutService } from '../services/checkout-service.js';

export const checkoutRoutes = new Hono();

checkoutRoutes.post(
  '/',
  createRateLimit({ keyPrefix: 'checkout', max: 20, windowMs: 60_000 }),
  async (c) => {
    let body: unknown = {};
    try {
      body = await c.req.json();
    } catch {
      body = {};
    }
    const order = await checkoutService.checkout(ownerFromRequest(c), body);
    return c.json(order, 201);
  },
);
