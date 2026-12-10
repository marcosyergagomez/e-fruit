import {
  ProductStatus,
  productCreateSchema,
  productListQuerySchema,
  productUpdateSchema,
  type ProductCreateInput,
  type ProductListQuery,
  type ProductUpdateInput,
} from '@e-fruit/shared';
import { ConflictError, NotFoundError, ValidationError } from '../domain/errors.js';
import {
  productRepository,
  type ProductWithLots,
} from '../repositories/product-repository.js';
import { categoryRepository } from '../repositories/category-repository.js';
import { getSellableQty } from './inventory-service.js';
import { scheduleRagReindex } from './rag-schedule.js';

export type ProductDto = {
  id: string;
  sku: string;
  name: string;
  nameEn: string | null;
  slug: string;
  description: string | null;
  descriptionEn: string | null;
  imageUrl: string | null;
  categoryId: string | null;
  category: { id: string; name: string; nameEn: string | null; slug: string } | null;
  saleMode: ProductWithLots['saleMode'];
  unitLabel: string;
  priceCents: number;
  minQty: number;
  stepQty: number;
  maxQty: number | null;
  status: ProductWithLots['status'];
  sellableQty: number;
  createdAt: string;
  updatedAt: string;
};

/** Commercial demo ranking: seasonal picks first, then category priority, then name. */
const FEATURED_SKUS = [
  'FRUT-017',
  'FRUT-022',
  'FRUT-001',
  'FRUT-009',
  'FRUT-028',
  'FRUT-026',
  'FRUT-047',
  'FRUT-030',
  'FRUT-019',
  'FRUT-020',
  'FRUT-040',
  'FRUT-004',
];
const CATEGORY_PRIORITY: Record<string, number> = {
  'frutos-rojos': 1,
  citricos: 2,
  'frutas-pepita': 3,
  tropicales: 4,
  'frutas-hueso': 5,
  melones: 6,
};

function featuredRank(product: ProductWithLots): number {
  const skuIdx = FEATURED_SKUS.indexOf(product.sku);
  const featured = skuIdx === -1 ? 1000 : skuIdx;
  const cat = CATEGORY_PRIORITY[product.category?.slug ?? ''] ?? 50;
  return featured * 1000 + cat * 10;
}

function toDto(product: ProductWithLots): ProductDto {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    nameEn: product.nameEn,
    slug: product.slug,
    description: product.description,
    descriptionEn: product.descriptionEn,
    imageUrl: product.imageUrl,
    categoryId: product.categoryId,
    category: product.category,
    saleMode: product.saleMode,
    unitLabel: product.unitLabel,
    priceCents: product.priceCents,
    minQty: product.minQty,
    stepQty: product.stepQty,
    maxQty: product.maxQty,
    status: product.status,
    sellableQty: getSellableQty(product.lots),
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export class ProductService {
  async listPublished(rawQuery: unknown) {
    const query = productListQuerySchema.parse({
      ...(rawQuery as object),
      status: ProductStatus.PUBLISHED,
    });
    return this.list(query);
  }

  async listAll(rawQuery: unknown) {
    const query = productListQuerySchema.parse(rawQuery ?? {});
    return this.list(query);
  }

  private async list(query: ProductListQuery) {
    const skip = (query.page - 1) * query.pageSize;
    const sort = query.sort ?? 'featured';

    if (sort === 'featured') {
      const { items, total } = await productRepository.findMany({
        status: query.status,
        categoryId: query.categoryId,
        saleMode: query.saleMode,
        q: query.q,
        skip: 0,
        take: 500,
      });
      const ranked = [...items].sort((a, b) => {
        const byRank = featuredRank(a) - featuredRank(b);
        return byRank !== 0 ? byRank : a.name.localeCompare(b.name, 'es');
      });
      return {
        items: ranked.slice(skip, skip + query.pageSize).map(toDto),
        total,
        page: query.page,
        pageSize: query.pageSize,
      };
    }

    const orderBy =
      sort === 'price_asc'
        ? { priceCents: 'asc' as const }
        : sort === 'price_desc'
          ? { priceCents: 'desc' as const }
          : { name: 'asc' as const };

    const { items, total } = await productRepository.findMany({
      status: query.status,
      categoryId: query.categoryId,
      saleMode: query.saleMode,
      q: query.q,
      orderBy,
      skip,
      take: query.pageSize,
    });

    return {
      items: items.map(toDto),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async getBySlug(slug: string, opts?: { publishedOnly?: boolean }): Promise<ProductDto> {
    const product = await productRepository.findBySlug(slug);
    if (!product) {
      throw new NotFoundError(`Product not found: ${slug}`);
    }
    if (opts?.publishedOnly && product.status !== ProductStatus.PUBLISHED) {
      throw new NotFoundError(`Product not found: ${slug}`);
    }
    return toDto(product);
  }

  async getById(id: string): Promise<ProductDto> {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new NotFoundError(`Product not found: ${id}`);
    }
    return toDto(product);
  }

  async create(raw: unknown): Promise<ProductDto> {
    const parsed = productCreateSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ValidationError('Invalid product payload', parsed.error.flatten());
    }
    const input: ProductCreateInput = parsed.data;

    const existingSku = await productRepository.findBySku(input.sku);
    if (existingSku) {
      throw new ConflictError(`SKU already exists: ${input.sku}`);
    }

    if (input.categoryId) {
      const category = await categoryRepository.findById(input.categoryId);
      if (!category) {
        throw new ValidationError(`Category not found: ${input.categoryId}`);
      }
    }

    const created = await productRepository.create({
      sku: input.sku,
      name: input.name,
      nameEn: input.nameEn,
      slug: input.slug,
      description: input.description,
      descriptionEn: input.descriptionEn ?? null,
      imageUrl: input.imageUrl ?? null,
      saleMode: input.saleMode,
      unitLabel: input.unitLabel,
      priceCents: input.priceCents,
      minQty: input.minQty,
      stepQty: input.stepQty,
      maxQty: input.maxQty ?? null,
      status: input.status,
      ...(input.categoryId
        ? { category: { connect: { id: input.categoryId } } }
        : {}),
    });

    const dto = await this.getById(created.id);
    if (dto.status === ProductStatus.PUBLISHED) {
      scheduleRagReindex('product_create');
    }
    return dto;
  }

  async update(id: string, raw: unknown): Promise<ProductDto> {
    const existing = await productRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Product not found: ${id}`);
    }

    const parsed = productUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ValidationError('Invalid product update', parsed.error.flatten());
    }
    const input: ProductUpdateInput = parsed.data;

    if (input.sku && input.sku !== existing.sku) {
      const clash = await productRepository.findBySku(input.sku);
      if (clash) {
        throw new ConflictError(`SKU already exists: ${input.sku}`);
      }
    }

    if (input.categoryId) {
      const category = await categoryRepository.findById(input.categoryId);
      if (!category) {
        throw new ValidationError(`Category not found: ${input.categoryId}`);
      }
    }

    await productRepository.update(id, {
      ...(input.sku !== undefined ? { sku: input.sku } : {}),
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.nameEn !== undefined ? { nameEn: input.nameEn } : {}),
      ...(input.slug !== undefined ? { slug: input.slug } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.descriptionEn !== undefined ? { descriptionEn: input.descriptionEn } : {}),
      ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
      ...(input.saleMode !== undefined ? { saleMode: input.saleMode } : {}),
      ...(input.unitLabel !== undefined ? { unitLabel: input.unitLabel } : {}),
      ...(input.priceCents !== undefined ? { priceCents: input.priceCents } : {}),
      ...(input.minQty !== undefined ? { minQty: input.minQty } : {}),
      ...(input.stepQty !== undefined ? { stepQty: input.stepQty } : {}),
      ...(input.maxQty !== undefined ? { maxQty: input.maxQty } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.categoryId !== undefined
        ? input.categoryId === null
          ? { category: { disconnect: true } }
          : { category: { connect: { id: input.categoryId } } }
        : {}),
    });

    const dto = await this.getById(id);
    scheduleRagReindex('product_update');
    return dto;
  }
}

export const productService = new ProductService();
