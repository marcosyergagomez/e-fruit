/**
 * Public category list. Callers: app.ts → /categories. Uses category-service.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import { Hono } from 'hono';
import { categoryService } from '../services/category-service.js';

export const categoryRoutes = new Hono();

categoryRoutes.get('/', async (c) => {
  const result = await categoryService.listAll();
  return c.json(result);
});
