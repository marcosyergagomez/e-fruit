import { Hono } from 'hono';
import { categoryRepository } from '../repositories/category-repository.js';

export const categoryRoutes = new Hono();

categoryRoutes.get('/', async (c) => {
  const items = await categoryRepository.findAll();
  return c.json({
    items: items.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      parentId: cat.parentId,
      createdAt: cat.createdAt.toISOString(),
      updatedAt: cat.updatedAt.toISOString(),
    })),
  });
});
