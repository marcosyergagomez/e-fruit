/**
 * Cart HTTP routes. Callers: app.ts → /cart.
 * Guest identity via x-guest-key; Phase 1C simulated storefront.
 */
import { Hono } from 'hono';
import { ownerFromRequest } from '../lib/guest-owner.js';
import { createRateLimit } from '../middleware/rate-limit.js';
import { cartService } from '../services/cart-service.js';

export const cartRoutes = new Hono();

cartRoutes.get('/', async (c) => {
  const cart = await cartService.getOrCreate(ownerFromRequest(c));
  if (cart.guestKey) {
    c.header('x-guest-key', cart.guestKey);
  }
  return c.json(cart);
});

cartRoutes.post(
  '/items',
  createRateLimit({ keyPrefix: 'cart-items', max: 60, windowMs: 60_000 }),
  async (c) => {
    const body = await c.req.json();
    const cart = await cartService.addItem(ownerFromRequest(c), body);
    if (cart.guestKey) {
      c.header('x-guest-key', cart.guestKey);
    }
    return c.json(cart, 201);
  },
);

cartRoutes.patch('/items/:productId', async (c) => {
  const productId = c.req.param('productId');
  const body = await c.req.json();
  const cart = await cartService.updateItem(ownerFromRequest(c), productId, body);
  if (cart.guestKey) {
    c.header('x-guest-key', cart.guestKey);
  }
  return c.json(cart);
});

cartRoutes.delete('/items/:productId', async (c) => {
  const productId = c.req.param('productId');
  const cart = await cartService.removeItem(ownerFromRequest(c), productId);
  if (cart.guestKey) {
    c.header('x-guest-key', cart.guestKey);
  }
  return c.json(cart);
});
