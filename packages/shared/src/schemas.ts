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
  imageUrl: z.string().url().optional().nullable(),
  categoryId: z.string().cuid().optional().nullable(),
  saleMode: saleModeSchema,
  unitLabel: z.string().min(1).max(32),
  priceCents: moneyCentsSchema,
  minQty: z.number().positive().default(1),
  stepQty: z.number().positive().default(1),
  maxQty: z.number().positive().optional().nullable(),
  status: productStatusSchema.default(ProductStatus.DRAFT),
});

export const productUpdateSchema = productCreateSchema.partial();

export const productListQuerySchema = z.object({
  status: productStatusSchema.optional(),
  categoryId: z.string().cuid().optional(),
  q: z.string().max(120).optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(50),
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
  imageUrl: z.string().url().optional().nullable(),
});

export const cartItemInputSchema = z.object({
  productId: z.string().cuid(),
  quantity: z.number().positive(),
});

export const cartItemUpdateSchema = z.object({
  quantity: z.number().positive(),
});

/** Guest checkout requires a valid email; authenticated checkout may omit it. */
export const checkoutBodySchema = z.object({
  guestEmail: z.string().trim().email().optional(),
});

export type ProductCreateInput = z.infer<typeof productCreateSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
export type CatalogSheetRow = z.infer<typeof catalogSheetRowSchema>;
export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CartItemUpdateInput = z.infer<typeof cartItemUpdateSchema>;
export type CheckoutBody = z.infer<typeof checkoutBodySchema>;
