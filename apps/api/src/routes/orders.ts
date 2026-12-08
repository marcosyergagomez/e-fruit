/**
 * Order confirmation by orderNumber + access token (?token= or x-order-token).
 * Callers: app.ts → /orders/:orderNumber. User: "Corrige todo para mejorarlo"
 */
import { Hono } from 'hono';
import { createRateLimit } from '../middleware/rate-limit.js';
import { checkoutService } from '../services/checkout-service.js';

export const orderRoutes = new Hono();

orderRoutes.get(
  '/:orderNumber',
  createRateLimit({ keyPrefix: 'orders', max: 60, windowMs: 60_000 }),
  async (c) => {
    const orderNumber = c.req.param('orderNumber');
    const token =
      c.req.query('token')?.trim() || c.req.header('x-order-token')?.trim() || null;
    const order = await checkoutService.getByOrderNumber(orderNumber, token);
    return c.json(order);
  },
);
