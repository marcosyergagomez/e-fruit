import {
  ProductStatus,
  SaleMode,
  cartItemInputSchema,
  cartItemUpdateSchema,
} from '@e-fruit/shared';
import { NotFoundError, ValidationError } from '../domain/errors.js';
import { issueGuestKey, isValidGuestKey } from '../lib/guest-key.js';
import {
  cartRepository,
  type CartWithItems,
} from '../repositories/cart-repository.js';
import { productRepository } from '../repositories/product-repository.js';
import { calculateLinePrice } from './pricing-service.js';
import { inventoryService } from './inventory-service.js';
import { isValidCartQuantity } from './cart-quantity.js';

export type CartOwner = {
  userId?: string;
  guestKey?: string;
};

export type CartProductSummary = {
  id: string;
  sku: string;
  name: string;
  nameEn: string | null;
  slug: string;
  imageUrl: string | null;
  saleMode: string;
  unitLabel: string;
  priceCents: number;
  minQty: number;
  stepQty: number;
  maxQty: number | null;
};

export type CartItemDto = {
  productId: string;
  quantity: number;
  lineCents: number;
  isEstimate: boolean;
  product: CartProductSummary;
};

export type CartDto = {
  id: string;
  guestKey: string | null;
  userId: string | null;
  items: CartItemDto[];
  subtotalCents: number;
  hasEstimatedPrices: boolean;
};

function resolveGuestKey(owner: CartOwner): string {
  const provided = owner.guestKey?.trim();
  if (provided) {
    if (!isValidGuestKey(provided)) {
      throw new ValidationError('Invalid or unsigned x-guest-key');
    }
    return provided;
  }
  return issueGuestKey();
}

function toCartDto(cart: CartWithItems): CartDto {
  const items: CartItemDto[] = cart.items.map((item) => {
    const priced = calculateLinePrice(
      { saleMode: item.product.saleMode, priceCents: item.product.priceCents },
      item.quantity,
    );
    return {
      productId: item.productId,
      quantity: item.quantity,
      lineCents: priced.lineCents,
      isEstimate: priced.isEstimate,
      product: {
        id: item.product.id,
        sku: item.product.sku,
        name: item.product.name,
        nameEn: item.product.nameEn,
        slug: item.product.slug,
        imageUrl: item.product.imageUrl,
        saleMode: item.product.saleMode,
        unitLabel: item.product.unitLabel,
        priceCents: item.product.priceCents,
        minQty: item.product.minQty,
        stepQty: item.product.stepQty,
        maxQty: item.product.maxQty,
      },
    };
  });

  const subtotalCents = items.reduce((sum, i) => sum + i.lineCents, 0);
  const hasEstimatedPrices = items.some((i) => i.isEstimate);

  return {
    id: cart.id,
    guestKey: cart.guestKey,
    userId: cart.userId,
    items,
    subtotalCents,
    hasEstimatedPrices,
  };
}

export class CartService {
  async getOrCreate(owner: CartOwner): Promise<CartDto> {
    const cart = await this.resolveCart(owner);
    return toCartDto(cart);
  }

  /** Internal: load cart entity for checkout. */
  async getCartEntity(owner: CartOwner): Promise<CartWithItems> {
    return this.resolveCart(owner);
  }

  async addItem(owner: CartOwner, raw: unknown): Promise<CartDto> {
    const parsed = cartItemInputSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ValidationError('Invalid cart item', parsed.error.flatten());
    }

    const cart = await this.resolveCart(owner);
    const existing = await cartRepository.findItem(cart.id, parsed.data.productId);
    const nextQty = (existing?.quantity ?? 0) + parsed.data.quantity;
    await this.validateAndUpsert(cart.id, parsed.data.productId, nextQty);
    const refreshed = await cartRepository.findById(cart.id);
    return toCartDto(refreshed!);
  }

  async updateItem(owner: CartOwner, productId: string, raw: unknown): Promise<CartDto> {
    const parsed = cartItemUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ValidationError('Invalid cart item update', parsed.error.flatten());
    }

    const cart = await this.resolveCart(owner);
    const existing = await cartRepository.findItem(cart.id, productId);
    if (!existing) {
      throw new NotFoundError(`Cart item not found: ${productId}`);
    }

    await this.validateAndUpsert(cart.id, productId, parsed.data.quantity);
    const refreshed = await cartRepository.findById(cart.id);
    return toCartDto(refreshed!);
  }

  async removeItem(owner: CartOwner, productId: string): Promise<CartDto> {
    const cart = await this.resolveCart(owner);
    const existing = await cartRepository.findItem(cart.id, productId);
    if (!existing) {
      throw new NotFoundError(`Cart item not found: ${productId}`);
    }

    await cartRepository.deleteItem(cart.id, productId);
    await cartRepository.touch(cart.id);
    const refreshed = await cartRepository.findById(cart.id);
    return toCartDto(refreshed!);
  }

  async clear(cartId: string): Promise<void> {
    await cartRepository.clearItems(cartId);
    await cartRepository.touch(cartId);
  }

  private async resolveCart(owner: CartOwner): Promise<CartWithItems> {
    if (owner.userId) {
      const existing = await cartRepository.findByUserId(owner.userId);
      if (existing) return existing;
      return cartRepository.create({ userId: owner.userId });
    }

    const guestKey = resolveGuestKey(owner);
    const existing = await cartRepository.findByGuestKey(guestKey);
    if (existing) return existing;
    return cartRepository.create({ guestKey });
  }

  private async validateAndUpsert(
    cartId: string,
    productId: string,
    quantity: number,
  ): Promise<void> {
    const product = await productRepository.findById(productId);
    if (!product) {
      throw new NotFoundError(`Product not found: ${productId}`);
    }
    if (product.status !== ProductStatus.PUBLISHED) {
      throw new ValidationError('Product is not published', { productId, status: product.status });
    }

    if (product.saleMode === SaleMode.UNIT && !Number.isInteger(quantity)) {
      throw new ValidationError('UNIT quantities must be whole numbers', {
        quantity,
      });
    }

    if (
      !isValidCartQuantity(quantity, {
        minQty: product.minQty,
        stepQty: product.stepQty,
        maxQty: product.maxQty,
      })
    ) {
      throw new ValidationError('Quantity outside min/step/max rules', {
        quantity,
        minQty: product.minQty,
        stepQty: product.stepQty,
        maxQty: product.maxQty,
      });
    }

    const sellable = await inventoryService.getSellableQtyForProduct(productId);
    if (quantity > sellable + 1e-9) {
      throw new ValidationError('Quantity exceeds sellable stock', {
        quantity,
        sellable,
      });
    }

    const { lineCents } = calculateLinePrice(
      { saleMode: product.saleMode, priceCents: product.priceCents },
      quantity,
    );

    await cartRepository.upsertItem(cartId, productId, quantity, lineCents);
    await cartRepository.touch(cartId);
  }
}

export const cartService = new CartService();
