/**
 * Public order confirmation by orderNumber.
 * Callers: app.ts → /orders/:orderNumber.
 */
import { Hono } from 'hono';
import { checkoutService } from '../services/checkout-service.js';

export const orderRoutes = new Hono();

orderRoutes.get('/:orderNumber', async (c) => {
  const orderNumber = c.req.param('orderNumber');
  const order = await checkoutService.getByOrderNumber(orderNumber);
  return c.json(order);
});
