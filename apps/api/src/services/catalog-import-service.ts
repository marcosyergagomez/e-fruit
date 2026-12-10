import {
  ProductStatus,
  SaleMode,
  catalogSheetRowSchema,
  toSlug,
  type CatalogSheetRow,
} from '@e-fruit/shared';
import { ValidationError } from '../domain/errors.js';
import { catalogImportRepository } from '../repositories/catalog-import-repository.js';
import { categoryRepository } from '../repositories/category-repository.js';
import { inventoryLotRepository } from '../repositories/inventory-lot-repository.js';
import { productRepository } from '../repositories/product-repository.js';
import { scheduleRagReindex } from './rag-schedule.js';

export type CatalogImportRowError = {
  row: number;
  sku?: string;
  message: string;
};

export type CatalogImportResult = {
  importId: string;
  filename: string;
  totalRows: number;
  successRows: number;
  errorRows: number;
  errors: CatalogImportRowError[];
};

const REQUIRED_HEADERS = [
  'sku',
  'name',
  'category',
  'saleMode',
  'unitLabel',
  'priceCents',
  'stock',
] as const;

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    throw new ValidationError('CSV is empty');
  }

  const headers = parseCsvLine(lines[0]!).map((h) => h.trim());
  const rows = lines.slice(1).map(parseCsvLine);
  return { headers, rows };
}

function rowToRecord(headers: string[], cells: string[]): Record<string, string> {
  const record: Record<string, string> = {};
  for (let i = 0; i < headers.length; i += 1) {
    const key = headers[i];
    if (!key) continue;
    record[key] = (cells[i] ?? '').trim();
  }
  return record;
}

function coerceRow(raw: Record<string, string>): unknown {
  const priceRaw = raw.priceCents ?? '';
  const stockRaw = raw.stock ?? '';
  const statusRaw = raw.status?.trim();
  const expiresRaw = raw.expiresAt?.trim();
  const imageRaw = raw.imageUrl?.trim();
  const nameEn = raw.nameEn?.trim();
  const descriptionEn = raw.descriptionEn?.trim();

  return {
    sku: raw.sku,
    name: raw.name,
    ...(nameEn ? { nameEn } : {}),
    category: raw.category,
    saleMode: raw.saleMode?.toUpperCase(),
    unitLabel: raw.unitLabel,
    priceCents: priceRaw === '' ? NaN : Number(priceRaw),
    stock: stockRaw === '' ? NaN : Number(stockRaw),
    ...(expiresRaw ? { expiresAt: expiresRaw } : {}),
    ...(statusRaw ? { status: statusRaw.toUpperCase() } : {}),
    ...(imageRaw ? { imageUrl: imageRaw } : {}),
    ...(descriptionEn ? { descriptionEn } : {}),
  };
}

function defaultQtySteps(saleMode: SaleMode): { minQty: number; stepQty: number } {
  if (saleMode === SaleMode.WEIGHT) {
    return { minQty: 0.25, stepQty: 0.25 };
  }
  return { minQty: 1, stepQty: 1 };
}

export class CatalogImportService {
  async importCsvText(
    csvText: string,
    filename = 'catalog.csv',
  ): Promise<CatalogImportResult> {
    const { headers, rows } = parseCsv(csvText);

    for (const required of REQUIRED_HEADERS) {
      if (!headers.includes(required)) {
        throw new ValidationError(`Missing required CSV column: ${required}`);
      }
    }

    const record = await catalogImportRepository.create({
      filename,
      status: 'PROCESSING',
    });

    const errors: CatalogImportRowError[] = [];
    let successRows = 0;

    for (let i = 0; i < rows.length; i += 1) {
      const rowNumber = i + 2; // header is row 1
      const raw = rowToRecord(headers, rows[i]!);
      const coerced = coerceRow(raw);
      const parsed = catalogSheetRowSchema.safeParse(coerced);

      if (!parsed.success) {
        errors.push({
          row: rowNumber,
          sku: raw.sku || undefined,
          message: parsed.error.issues.map((iss) => iss.message).join('; '),
        });
        continue;
      }

      try {
        await this.upsertRow(parsed.data);
        successRows += 1;
      } catch (err) {
        errors.push({
          row: rowNumber,
          sku: parsed.data.sku,
          message: err instanceof Error ? err.message : 'Unknown import error',
        });
      }
    }

    const totalRows = rows.length;
    const errorRows = errors.length;
    const status = successRows === 0 && totalRows > 0 ? 'FAILED' : 'COMPLETED';

    await catalogImportRepository.update(record.id, {
      status,
      totalRows,
      successRows,
      errorRows,
      errorReport: errors,
    });

    if (successRows > 0) {
      scheduleRagReindex('catalog_import');
    }

    return {
      importId: record.id,
      filename,
      totalRows,
      successRows,
      errorRows,
      errors,
    };
  }

  private async upsertRow(row: CatalogSheetRow): Promise<void> {
    const categorySlug = toSlug(row.category);
    const category = await categoryRepository.upsertBySlug(
      categorySlug,
      { name: row.category, slug: categorySlug },
      { name: row.category },
    );

    const productSlug = toSlug(row.name);
    const status = row.status ?? ProductStatus.PUBLISHED;
    const steps = defaultQtySteps(row.saleMode);

    const product = await productRepository.upsertBySku(
      row.sku,
      {
        sku: row.sku,
        name: row.name,
        nameEn: row.nameEn ?? null,
        descriptionEn: row.descriptionEn ?? null,
        slug: productSlug,
        imageUrl: row.imageUrl ?? null,
        saleMode: row.saleMode,
        unitLabel: row.unitLabel,
        priceCents: row.priceCents,
        minQty: steps.minQty,
        stepQty: steps.stepQty,
        status,
        category: { connect: { id: category.id } },
      },
      {
        name: row.name,
        ...(row.nameEn !== undefined ? { nameEn: row.nameEn } : {}),
        ...(row.descriptionEn !== undefined ? { descriptionEn: row.descriptionEn } : {}),
        slug: productSlug,
        ...(row.imageUrl !== undefined ? { imageUrl: row.imageUrl } : {}),
        saleMode: row.saleMode,
        unitLabel: row.unitLabel,
        priceCents: row.priceCents,
        status,
        category: { connect: { id: category.id } },
      },
    );

    const expiresAt = row.expiresAt ? new Date(row.expiresAt) : null;
    await inventoryLotRepository.replaceProductStock(product.id, row.stock, expiresAt);
  }
}

export const catalogImportService = new CatalogImportService();
