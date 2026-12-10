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

/** Money amounts are stored and transferred as integer minor units (cents). Postgres INT max. */
export const moneyCentsSchema = z.number().int().nonnegative().max(2_147_483_647);

const quantitySchema = z.number().finite().positive().max(1_000_000);

/** Accept ISO datetime or plain calendar date (YYYY-MM-DD) from spreadsheets. */
export const sheetDateSchema = z
  .string()
  .min(1)
  .refine((value) => !Number.isNaN(Date.parse(value.length === 10 ? `${value}T00:00:00.000Z` : value)), {
    message: 'Invalid date',
  })
  .transform((value) =>
    value.length === 10 ? `${value}T00:00:00.000Z` : new Date(value).toISOString(),
  );

export const productCreateSchema = z
  .object({
    sku: z.string().min(1).max(64),
    name: z.string().min(1).max(160),
    nameEn: z.string().min(1).max(160),
    slug: z.string().min(1).max(180),
    description: z.string().max(4000).optional(),
    descriptionEn: z.string().max(4000).optional(),
    imageUrl: z.string().url().optional().nullable(),
    categoryId: z.string().cuid().optional().nullable(),
    saleMode: saleModeSchema,
    unitLabel: z.string().min(1).max(32),
    priceCents: moneyCentsSchema,
    minQty: z.number().finite().positive().default(1),
    stepQty: z.number().finite().positive().default(1),
    maxQty: z.number().finite().positive().optional().nullable(),
    status: productStatusSchema.default(ProductStatus.DRAFT),
  })
  .superRefine((data, ctx) => {
    if (data.maxQty != null && data.maxQty < data.minQty) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'maxQty must be >= minQty',
        path: ['maxQty'],
      });
    }
  });

/** Partial update without re-applying create defaults (avoids resetting status/min/step on PATCH). */
export const productUpdateSchema = z
  .object({
    sku: z.string().min(1).max(64).optional(),
    name: z.string().min(1).max(160).optional(),
    nameEn: z.string().min(1).max(160).optional().nullable(),
    slug: z.string().min(1).max(180).optional(),
    description: z.string().max(4000).optional().nullable(),
    descriptionEn: z.string().max(4000).optional().nullable(),
    imageUrl: z.string().url().optional().nullable(),
    categoryId: z.string().cuid().optional().nullable(),
    saleMode: saleModeSchema.optional(),
    unitLabel: z.string().min(1).max(32).optional(),
    priceCents: moneyCentsSchema.optional(),
    minQty: z.number().finite().positive().optional(),
    stepQty: z.number().finite().positive().optional(),
    maxQty: z.number().finite().positive().optional().nullable(),
    status: productStatusSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.minQty != null && data.maxQty != null && data.maxQty < data.minQty) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'maxQty must be >= minQty',
        path: ['maxQty'],
      });
    }
  });

export const productListSortSchema = z.enum(['featured', 'name', 'price_asc', 'price_desc']);

export const productListQuerySchema = z.object({
  status: productStatusSchema.optional(),
  categoryId: z.string().cuid().optional(),
  saleMode: saleModeSchema.optional(),
  q: z.string().max(120).optional(),
  sort: productListSortSchema.default('featured'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(50),
});

export const catalogSheetRowSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  nameEn: z.string().min(1).optional(),
  category: z.string().min(1),
  saleMode: saleModeSchema,
  unitLabel: z.string().min(1),
  priceCents: moneyCentsSchema,
  stock: z.number().finite().nonnegative().max(1_000_000),
  expiresAt: sheetDateSchema.optional(),
  status: productStatusSchema.optional(),
  imageUrl: z.string().url().optional().nullable(),
  descriptionEn: z.string().optional(),
});
export const cartItemInputSchema = z.object({
  productId: z.string().cuid(),
  quantity: quantitySchema,
});

export const cartItemUpdateSchema = z.object({
  quantity: quantitySchema,
});

/** Guest checkout requires a valid email; authenticated checkout may omit it. */
export const checkoutBodySchema = z.object({
  guestEmail: z.string().trim().email().optional(),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
});

export const loginBodySchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(128),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    OrderStatus.FULFILLING,
    OrderStatus.COMPLETED,
    OrderStatus.CANCELLED,
  ]),
});

export const weightAdjustSchema = z.object({
  fulfilledQuantity: quantitySchema,
});

export const orderListQuerySchema = z.object({
  status: orderStatusSchema.optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(8000),
});

export const chatRequestSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(40),
});

export type ProductCreateInput = z.infer<typeof productCreateSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
export type CatalogSheetRow = z.infer<typeof catalogSheetRowSchema>;
export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CartItemUpdateInput = z.infer<typeof cartItemUpdateSchema>;
export type CheckoutBody = z.infer<typeof checkoutBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
export type WeightAdjustInput = z.infer<typeof weightAdjustSchema>;
export type OrderListQuery = z.infer<typeof orderListQuerySchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;
