/**
 * Build / refresh DocumentChunk rows from published products + delivery markdown.
 * Callers: admin rag route, packages/db rag-ingest script.
 */
import { readFile } from 'node:fs/promises';
import {
  DocumentChunkSource,
  ProductStatus,
  prisma,
  type Prisma,
} from '@e-fruit/db';
import { getSellableQty } from './inventory-service.js';
import { resolveDeliverySlaPath } from './rag-paths.js';
import { embedText, toPgVectorLiteral } from '../lib/gemini.js';

export type RagIngestResult = {
  productsUpserted: number;
  docsUpserted: number;
  skippedEmbeddings: boolean;
};

function productChunkContent(product: {
  sku: string;
  name: string;
  nameEn: string | null;
  slug: string;
  description: string | null;
  descriptionEn: string | null;
  saleMode: string;
  unitLabel: string;
  priceCents: number;
  status: string;
  category: { name: string; nameEn: string | null; slug: string } | null;
  lots: Array<{
    id: string;
    quantity: number;
    reservedQuantity: number;
    expiresAt: Date | null;
  }>;
}): string {
  const sellable = getSellableQty(product.lots);
  const lines = [
    `Product: ${product.name}`,
    product.nameEn ? `Name (EN): ${product.nameEn}` : null,
    `SKU: ${product.sku}`,
    `Slug: ${product.slug}`,
    `Sale mode: ${product.saleMode} (${product.unitLabel})`,
    `Price: ${(product.priceCents / 100).toFixed(2)} EUR`,
    `Sellable stock: ${sellable}`,
    `Status: ${product.status}`,
    product.category
      ? `Category: ${product.category.name}${product.category.nameEn ? ` / ${product.category.nameEn}` : ''} (${product.category.slug})`
      : null,
    product.description ? `Description: ${product.description}` : null,
    product.descriptionEn ? `Description (EN): ${product.descriptionEn}` : null,
  ];
  return lines.filter(Boolean).join('\n');
}

async function upsertChunk(input: {
  sourceType: DocumentChunkSource;
  sourceId: string;
  title: string;
  content: string;
  metadata: Prisma.InputJsonValue;
  embedding: number[] | null;
}): Promise<void> {
  const existing = await prisma.documentChunk.findUnique({
    where: {
      sourceType_sourceId: {
        sourceType: input.sourceType,
        sourceId: input.sourceId,
      },
    },
  });

  if (existing) {
    await prisma.documentChunk.update({
      where: { id: existing.id },
      data: {
        title: input.title,
        content: input.content,
        metadata: input.metadata,
      },
    });
  } else {
    await prisma.documentChunk.create({
      data: {
        sourceType: input.sourceType,
        sourceId: input.sourceId,
        title: input.title,
        content: input.content,
        metadata: input.metadata,
      },
    });
  }

  if (input.embedding) {
    const literal = toPgVectorLiteral(input.embedding);
    // Vector literal is numeric-only from embedText; sourceType is enum-controlled.
    await prisma.$executeRawUnsafe(
      `UPDATE "DocumentChunk" SET embedding = '${literal}'::vector, "updatedAt" = NOW()
       WHERE "sourceType" = $1::"DocumentChunkSource" AND "sourceId" = $2`,
      input.sourceType,
      input.sourceId,
    );
  }
}

export class RagIngestService {
  async reindex(opts?: { skipEmbeddings?: boolean }): Promise<RagIngestResult> {
    const skipEmbeddings = Boolean(opts?.skipEmbeddings) || !process.env.GEMINI_API_KEY?.trim();
    let productsUpserted = 0;
    let docsUpserted = 0;

    const products = await prisma.product.findMany({
      where: { status: ProductStatus.PUBLISHED },
      include: { category: true, lots: true },
    });

    for (const product of products) {
      const content = productChunkContent(product);
      const embedding = skipEmbeddings ? null : await embedText(content);
      await upsertChunk({
        sourceType: DocumentChunkSource.PRODUCT,
        sourceId: product.id,
        title: product.name,
        content,
        metadata: {
          sku: product.sku,
          slug: product.slug,
          priceCents: product.priceCents,
          saleMode: product.saleMode,
        },
        embedding,
      });
      productsUpserted += 1;
    }

    const deliveryPath = resolveDeliverySlaPath();
    if (deliveryPath) {
      const markdown = await readFile(deliveryPath, 'utf8');
      const embedding = skipEmbeddings ? null : await embedText(markdown);
      await upsertChunk({
        sourceType: DocumentChunkSource.DOC,
        sourceId: 'delivery-sla',
        title: 'Delivery SLA',
        content: markdown,
        metadata: { path: 'docs/ai/delivery-sla.md' },
        embedding,
      });
      docsUpserted += 1;
    }

    // Drop PRODUCT chunks for unpublished / deleted products
    const publishedIds = new Set(products.map((p) => p.id));
    const stale = await prisma.documentChunk.findMany({
      where: { sourceType: DocumentChunkSource.PRODUCT },
      select: { id: true, sourceId: true },
    });
    const toDelete = stale.filter((row) => !publishedIds.has(row.sourceId)).map((row) => row.id);
    if (toDelete.length) {
      await prisma.documentChunk.deleteMany({ where: { id: { in: toDelete } } });
    }

    return { productsUpserted, docsUpserted, skippedEmbeddings: skipEmbeddings };
  }
}

export const ragIngestService = new RagIngestService();
