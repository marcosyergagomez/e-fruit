import { Hono } from 'hono';
import { ValidationError } from '../../domain/errors.js';
import { requireAdmin } from '../../middleware/demo-auth.js';
import { createRateLimit } from '../../middleware/rate-limit.js';
import { catalogImportService } from '../../services/catalog-import-service.js';

export const adminCatalogRoutes = new Hono();

adminCatalogRoutes.use('*', requireAdmin);
adminCatalogRoutes.use(
  '/import',
  createRateLimit({ keyPrefix: 'catalog-import', max: 10, windowMs: 60_000 }),
);

adminCatalogRoutes.post('/import', async (c) => {
  const contentType = c.req.header('content-type') ?? '';

  let csvText = '';
  let filename = 'catalog.csv';

  if (contentType.includes('multipart/form-data')) {
    const form = await c.req.parseBody();
    const file = form['file'];
    const textField = form['csv'];

    if (typeof textField === 'string' && textField.trim()) {
      csvText = textField;
    } else if (file && typeof file === 'object' && 'text' in file) {
      const blob = file as File;
      csvText = await blob.text();
      filename = blob.name || filename;
    } else {
      throw new ValidationError('Expected multipart field "file" or "csv"');
    }
  } else {
    csvText = await c.req.text();
    const disposition = c.req.header('x-filename');
    if (disposition) {
      filename = disposition;
    }
  }

  if (!csvText.trim()) {
    throw new ValidationError('CSV body is empty');
  }

  const result = await catalogImportService.importCsvText(csvText, filename);
  return c.json(result);
});
