/**
 * Admin mock-email inbox. Callers: app.ts → /admin/emails.
 * Demo only — no real delivery.
 */
import { Hono } from 'hono';
import { requireAdmin } from '../../middleware/demo-auth.js';
import { mockEmailService } from '../../services/mock-email-service.js';

export const adminEmailRoutes = new Hono();

adminEmailRoutes.use('*', requireAdmin);

adminEmailRoutes.get('/', async (c) => {
  const rawLimit = c.req.query('limit');
  const limit = rawLimit ? Number(rawLimit) : 50;
  return c.json({ items: mockEmailService.listSent(limit) });
});
