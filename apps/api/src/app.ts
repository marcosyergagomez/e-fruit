import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { toErrorResponse } from './lib/error-handler.js';
import { adminCatalogRoutes } from './routes/admin/catalog.js';
import { adminProductRoutes } from './routes/admin/products.js';
import { categoryRoutes } from './routes/categories.js';
import { healthRoutes } from './routes/health.js';
import { productRoutes } from './routes/products.js';

export function createApp() {
  const app = new Hono();

  app.use(
    '*',
    cors({
      origin: process.env.API_CORS_ORIGIN ?? 'http://localhost:3000',
    }),
  );

  app.onError((err, c) => toErrorResponse(err, c));

  app.route('/health', healthRoutes);
  app.route('/products', productRoutes);
  app.route('/categories', categoryRoutes);
  app.route('/admin/products', adminProductRoutes);
  app.route('/admin/catalog', adminCatalogRoutes);

  app.get('/', (c) =>
    c.json({
      name: 'e-fruit-api',
      version: '0.1.0',
      phase: 1,
    }),
  );

  return app;
}

