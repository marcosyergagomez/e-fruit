/**
 * Resolves cart owner from x-guest-key header.
 * Callers: routes/cart.ts, routes/checkout.ts.
 */
import type { Context } from 'hono';
import type { CartOwner } from '../services/cart-service.js';

export function ownerFromRequest(c: Context): CartOwner {
  const guestKey = c.req.header('x-guest-key')?.trim();
  return guestKey ? { guestKey } : {};
}
