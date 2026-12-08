import { Hono } from 'hono';

export const healthRoutes = new Hono();

healthRoutes.get('/', (c) =>
  c.json({
    status: 'ok',
    service: 'api',
    timestamp: new Date().toISOString(),
  }),
);
