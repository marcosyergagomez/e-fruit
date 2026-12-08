/**
 * Admin order management routes. Callers: app.ts → /admin/orders.
 * Affected API: list, get, patch status, weight adjust.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import { Hono } from 'hono';
import { requireAdmin } from '../../middleware/demo-auth.js';
import { orderFulfillmentService } from '../../services/order-fulfillment-service.js';

export const adminOrderRoutes = new Hono();

adminOrderRoutes.use('*', requireAdmin);

adminOrderRoutes.get('/', async (c) => {
  const result = await orderFulfillmentService.list(c.req.query());
  return c.json(result);
});

adminOrderRoutes.get('/:id', async (c) => {
  const order = await orderFulfillmentService.getById(c.req.param('id'));
  return c.json(order);
});

adminOrderRoutes.patch('/:id/status', async (c) => {
  const body = await c.req.json();
  const order = await orderFulfillmentService.updateStatus(c.req.param('id'), body);
  return c.json(order);
});

adminOrderRoutes.post('/:id/items/:itemId/weight', async (c) => {
  const body = await c.req.json();
  const order = await orderFulfillmentService.adjustWeight(
    c.req.param('id'),
    c.req.param('itemId'),
    body,
  );
  return c.json(order);
});
