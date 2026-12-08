import { z } from 'zod';
import {
  CatalogImportStatus,
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
  ProductStatus,
  SaleMode,
  UserRole,
} from './enums.js';

export const userRoleSchema = z.nativeEnum(UserRole);
export const saleModeSchema = z.nativeEnum(SaleMode);
export const productStatusSchema = z.nativeEnum(ProductStatus);
export const orderStatusSchema = z.nativeEnum(OrderStatus);
export const paymentProviderSchema = z.nativeEnum(PaymentProvider);
export const paymentStatusSchema = z.nativeEnum(PaymentStatus);
export const catalogImportStatusSchema = z.nativeEnum(CatalogImportStatus);

/** Money amounts are stored and transferred as integer minor units (cents). */
export const moneyCentsSchema = z.number().int().nonnegative();

export const productCreateSchema = z.object({
  sku: z.string().min(1).max(64),
  name: z.string().min(1).max(160),
  slug: z.string().min(1).max(180),
  description: z.string().max(4000).optional(),
  categoryId: z.string().cuid().optional(),
  saleMode: saleModeSchema,
  unitLabel: z.string().min(1).max(32),
  priceCents: moneyCentsSchema,
  minQty: z.number().positive(),
  stepQty: z.number().positive(),
  maxQty: z.number().positive().optional(),
  status: productStatusSchema.default(ProductStatus.DRAFT),
});

export const catalogSheetRowSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  saleMode: saleModeSchema,
  unitLabel: z.string().min(1),
  priceCents: moneyCentsSchema,
  stock: z.number().nonnegative(),
  expiresAt: z.string().datetime().optional(),
  status: productStatusSchema.optional(),
});

export type ProductCreateInput = z.infer<typeof productCreateSchema>;
export type CatalogSheetRow = z.infer<typeof catalogSheetRowSchema>;
