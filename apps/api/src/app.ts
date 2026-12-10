import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { toErrorResponse } from './lib/error-handler.js';
import { adminCatalogRoutes } from './routes/admin/catalog.js';
import { adminEmailRoutes } from './routes/admin/emails.js';
import { adminOrderRoutes } from './routes/admin/orders.js';
import { adminProductRoutes } from './routes/admin/products.js';
import { adminRagRoutes } from './routes/admin/rag.js';
import { authRoutes } from './routes/auth.js';
import { cartRoutes } from './routes/cart.js';
import { categoryRoutes } from './routes/categories.js';
import { chatRoutes } from './routes/chat.js';
import { checkoutRoutes } from './routes/checkout.js';
import { healthRoutes } from './routes/health.js';
import { orderRoutes } from './routes/orders.js';
import { productRoutes } from './routes/products.js';

export function createApp() {
  const app = new Hono();

  app.use(
    '*',
    cors({
      origin: process.env.API_CORS_ORIGIN ?? 'http://localhost:3000',
      allowHeaders: [
        'Content-Type',
        'Authorization',
        'x-guest-key',
        'x-demo-role',
        'x-filename',
        'Idempotency-Key',
        'x-order-token',
      ],
      exposeHeaders: ['x-guest-key'],
    }),
  );

  app.onError((err, c) => toErrorResponse(err, c));

  app.route('/health', healthRoutes);
  app.route('/auth', authRoutes);
  app.route('/products', productRoutes);
  app.route('/categories', categoryRoutes);
  app.route('/cart', cartRoutes);
  app.route('/checkout', checkoutRoutes);
  app.route('/orders', orderRoutes);
  app.route('/chat', chatRoutes);
  app.route('/admin/products', adminProductRoutes);
  app.route('/admin/catalog', adminCatalogRoutes);
  app.route('/admin/orders', adminOrderRoutes);
  app.route('/admin/emails', adminEmailRoutes);
  app.route('/admin/rag', adminRagRoutes);

  app.get('/', (c) =>
    c.json({
      name: 'e-fruit-api',
      version: '0.1.0',
      phase: '2',
    }),
  );

  return app;
}


