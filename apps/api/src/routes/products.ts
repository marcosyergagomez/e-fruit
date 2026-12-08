import { Hono } from 'hono';
import { productService } from '../services/product-service.js';

export const productRoutes = new Hono();

productRoutes.get('/', async (c) => {
  const result = await productService.listPublished(c.req.query());
  return c.json(result);
});

productRoutes.get('/:slug', async (c) => {
  const slug = c.req.param('slug');
  const product = await productService.getBySlug(slug, { publishedOnly: true });
  return c.json(product);
});
