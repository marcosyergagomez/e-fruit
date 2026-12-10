/**
 * Admin RAG reindex. POST /admin/rag/reindex
 */
import { Hono } from 'hono';
import { requireAdmin } from '../../middleware/demo-auth.js';
import { createRateLimit } from '../../middleware/rate-limit.js';
import { ragIngestService } from '../../services/rag-ingest-service.js';

export const adminRagRoutes = new Hono();

adminRagRoutes.use('*', requireAdmin);

adminRagRoutes.post(
  '/reindex',
  createRateLimit({ keyPrefix: 'rag-reindex', max: 5, windowMs: 60_000 }),
  async (c) => {
    const result = await ragIngestService.reindex();
    return c.json(result);
  },
);
