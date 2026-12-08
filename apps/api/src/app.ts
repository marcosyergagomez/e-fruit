import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { healthRoutes } from './routes/health.js';

export function createApp() {
  const app = new Hono();

  app.use(
    '*',
    cors({
      origin: process.env.API_CORS_ORIGIN ?? 'http://localhost:3000',
    }),
  );

  app.route('/health', healthRoutes);

  app.get('/', (c) =>
    c.json({
      name: 'e-fruit-api',
      version: '0.1.0',
      phase: 0,
    }),
  );

  return app;
}
