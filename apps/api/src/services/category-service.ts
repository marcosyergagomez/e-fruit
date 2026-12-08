/**
 * Category listing service (SRP: routes stay thin). Callers: routes/categories.ts.
 * Affected API: GET /categories. No write schemas.
 * User: "Pues mejora los puntos en los que este corto. Implementa para que parezca que lo ha hecho un fullstack senior experto en ecommerce"
 */
import { categoryRepository } from '../repositories/category-repository.js';

export type CategoryDto = {
  id: string;
  name: string;
  nameEn: string | null;
  slug: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
};

export class CategoryService {
  async listAll(): Promise<{ items: CategoryDto[] }> {
    const items = await categoryRepository.findAll();
    return {
      items: items.map((cat) => ({
        id: cat.id,
        name: cat.name,
        nameEn: cat.nameEn,
        slug: cat.slug,
        parentId: cat.parentId,
        createdAt: cat.createdAt.toISOString(),
        updatedAt: cat.updatedAt.toISOString(),
      })),
    };
  }
}

export const categoryService = new CategoryService();
