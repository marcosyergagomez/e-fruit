import { Hono } from 'hono';
import { requireAdmin } from '../../middleware/demo-auth.js';
import { productService } from '../../services/product-service.js';

export const adminProductRoutes = new Hono();

adminProductRoutes.use('*', requireAdmin);

adminProductRoutes.get('/', async (c) => {
  const result = await productService.listAll(c.req.query());
  return c.json(result);
});

adminProductRoutes.get('/:id', async (c) => {
  const product = await productService.getById(c.req.param('id'));
  return c.json(product);
});

adminProductRoutes.post('/', async (c) => {
  const body = await c.req.json();
  const product = await productService.create(body);
  return c.json(product, 201);
});

adminProductRoutes.patch('/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  const product = await productService.update(id, body);
  return c.json(product);
});
