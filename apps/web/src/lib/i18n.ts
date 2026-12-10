/**
 * Storefront locale helpers. Callers: LocaleProvider, ShopNav, RSC pages, product cards.
 * Cookie `locale` = es|en. Product copy falls back to Spanish.
 * User: "icono de ingles y español y haz que se pueda cambiar de idioma"
 */

export type Locale = 'es' | 'en';

export const LOCALE_COOKIE = 'locale';
export const DEFAULT_LOCALE: Locale = 'es';

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'es' || value === 'en';
}

export function pickLocalized(
  locale: Locale,
  es: string,
  en?: string | null,
): string {
  if (locale === 'en' && en?.trim()) return en;
  return es;
}

export function localizeUnitLabel(locale: Locale, unitLabel: string): string {
  if (locale !== 'en') return unitLabel;
  const map: Record<string, string> = {
    ud: 'pc',
    bandeja: 'tray',
    tarrina: 'punnet',
  };
  return map[unitLabel] ?? unitLabel;
}

export type Dictionary = {
  catalog: string;
  cart: string;
  login: string;
  logout: string;
  admin: string;
  shop: string;
  productsCount: (n: number) => string;
  searchPlaceholder: string;
  allCategories: string;
  allModes: string;
  byUnit: string;
  byWeight: string;
  add: string;
  adding: string;
  added: string;
  viewCart: string;
  outOfStock: string;
  estimatedAtWeigh: string;
  remaining: (qty: string, unit: string) => string;
  freshness: string;
  origin: string;
  deliveryNote: string;
  minOrder: string;
  goToCheckout: string;
  emptyCart: string;
  emptyCartCta: string;
  noResults: string;
  clearFilters: string;
  seeCatalog: string;
  checkout: string;
  demoBadge: string;
  confirmOrder: string;
  processing: string;
  guestEmail: string;
  subtotal: string;
  total: string;
  estimateNote: string;
  heroTagline: string;
  seeCatalogCta: string;
  goToCartCta: string;
  footerHours: string;
  footerDelivery: string;
  footerDemo: string;
  footerHoursBody: string;
  footerDeliveryBody: string;
  remove: string;
  quantity: string;
  cartEmptyTitle: string;
  payNow: string;
  language: string;
  navLabel: string;
  cartItemsLabel: (n: number) => string;
  addToCart: string;
  backToCatalog: string;
  retry: string;
  loading: string;
  loadingCart: string;
  loadingCheckout: string;
  emptyCartHint: string;
  estimated: string;
  estimatedShort: string;
  weightPriceNote: (unit: string) => string;
  quantityUnit: (unit: string) => string;
  qtyHelper: (min: string, step: string, unit: string) => string;
  decreaseQty: string;
  increaseQty: string;
  minimumLine: (qty: string, unit: string) => string;
  productFallback: string;
  summary: string;
  orderAs: string;
  guestEmailLabel: string;
  backToCart: string;
  stepsLabel: string;
  stepDetails: string;
  stepConfirmation: string;
  checkoutEmptyCart: string;
  estimateCheckoutNote: string;
  search: string;
  categoriesLabel: string;
  saleModeLabel: string;
  quantityOf: (name: string) => string;
  errCouldNotAdd: string;
  errCouldNotLoadCart: string;
  errCouldNotUpdate: string;
  errCouldNotRemove: string;
  errCheckoutFailed: string;
  errCatalogLoad: string;
  errEnterEmail: string;
  errInvalidEmail: string;
  fruteroName: string;
  fruteroSubtitle: string;
  fruteroWelcome: string;
  fruteroPlaceholder: string;
  fruteroSend: string;
  fruteroClose: string;
  fruteroError: string;
  fruteroStatusThinking: string;
  fruteroStatusTools: string;
  fruteroStatusAnswering: string;
  fruteroCitations: string;
};

const es: Dictionary = {
  catalog: 'Catálogo',
  cart: 'Cesta',
  login: 'Acceder',
  logout: 'Salir',
  admin: 'Admin',
  shop: 'Tienda',
  productsCount: (n) => `${n} productos. Precio por unidad o por peso.`,
  searchPlaceholder: 'Buscar fruta…',
  allCategories: 'Todas',
  allModes: 'Todos',
  byUnit: 'Por unidad',
  byWeight: 'Por peso',
  add: 'Añadir',
  adding: 'Añadiendo…',
  added: 'Añadido',
  viewCart: 'Ver cesta',
  outOfStock: 'Agotado',
  estimatedAtWeigh: 'Total estimado al pesar',
  remaining: (qty, unit) => `Quedan ~${qty} ${unit}`,
  freshness: 'Recién llegada. Consumo preferente según lote.',
  origin: 'Selección de temporada para la demo.',
  deliveryNote: 'Entrega demo: mañana o tarde en zona centro.',
  minOrder: 'Sin mínimo de pedido en esta demo.',
  goToCheckout: 'Ir al checkout',
  emptyCart: 'Tu cesta está vacía',
  emptyCartCta: 'Ver catálogo',
  noResults: 'No encontramos eso',
  clearFilters: 'Limpiar filtros',
  seeCatalog: 'Ver catálogo',
  checkout: 'Checkout',
  demoBadge: 'Demo · pago simulado',
  confirmOrder: 'Confirmar pedido',
  processing: 'Procesando…',
  guestEmail: 'Email para el pedido',
  subtotal: 'Subtotal',
  total: 'Total',
  estimateNote: 'Algunas líneas son estimadas hasta pesar.',
  heroTagline:
    'Fresco por unidad o por peso. Elige, llena la cesta y confirma con pago simulado.',
  seeCatalogCta: 'Ver catálogo',
  goToCartCta: 'Ir a la cesta',
  footerHours: 'Horario (demo)',
  footerDelivery: 'Entrega',
  footerDemo: 'Demo portfolio · pago simulado',
  footerHoursBody: 'Lun–Sáb 9:00–14:00 y 17:00–20:30\nDom 10:00–14:00',
  footerDeliveryBody:
    'Zona demo: centro y barrios próximos.\nFranja ficticia: mañana o tarde.',
  remove: 'Quitar',
  quantity: 'Cantidad',
  cartEmptyTitle: 'Tu cesta está vacía',
  payNow: 'Pagar',
  language: 'Idioma',
  navLabel: 'Navegación de tienda',
  cartItemsLabel: (n) => `${n} productos en la cesta`,
  addToCart: 'Añadir a la cesta',
  backToCatalog: '← Volver al catálogo',
  retry: 'Reintentar',
  loading: 'Cargando…',
  loadingCart: 'Cargando cesta…',
  loadingCheckout: 'Cargando checkout…',
  emptyCartHint: 'Elige fruta del catálogo y vuelve aquí para confirmar el pedido.',
  estimated: 'estimado',
  estimatedShort: '(est.)',
  weightPriceNote: (unit) =>
    `El precio por ${unit} es fijo; el total de la línea es una estimación hasta pesar el producto.`,
  quantityUnit: (unit) => `Cantidad (${unit})`,
  qtyHelper: (min, step, unit) => `Desde ${min} · de ${step} en ${step} ${unit}`,
  decreaseQty: 'Reducir cantidad',
  increaseQty: 'Aumentar cantidad',
  minimumLine: (qty, unit) => `Mínimo ${qty} ${unit}`,
  productFallback: 'Producto',
  summary: 'Resumen',
  orderAs: 'Pedido como',
  guestEmailLabel: 'Email (invitado)',
  backToCart: 'Volver a la cesta',
  stepsLabel: 'Pasos',
  stepDetails: 'Datos',
  stepConfirmation: 'Confirmación',
  checkoutEmptyCart: 'La cesta está vacía.',
  estimateCheckoutNote:
    'Incluye líneas por peso estimadas. El importe final puede ajustarse al preparar el pedido.',
  search: 'Buscar',
  categoriesLabel: 'Categorías',
  saleModeLabel: 'Modo de venta',
  quantityOf: (name) => `Cantidad de ${name}`,
  errCouldNotAdd: 'No se pudo añadir',
  errCouldNotLoadCart: 'No se pudo cargar la cesta',
  errCouldNotUpdate: 'No se pudo actualizar',
  errCouldNotRemove: 'No se pudo eliminar',
  errCheckoutFailed: 'Checkout fallido',
  errCatalogLoad: 'No se pudo cargar el catálogo',
  errEnterEmail: 'Introduce un email para el pedido invitado',
  errInvalidEmail: 'Introduce un email válido',
  fruteroName: 'El Frutero',
  fruteroSubtitle: 'Pregunta por precios, stock o entrega',
  fruteroWelcome:
    '¡Hola! Soy El Frutero. Pregúntame por fruta, precios, stock o plazos de entrega. Solo informo; no creo pedidos.',
  fruteroPlaceholder: '¿Qué fruta buscas?',
  fruteroSend: 'Enviar',
  fruteroClose: 'Cerrar chat',
  fruteroError: 'No pude responder ahora. Prueba de nuevo en un momento.',
  fruteroStatusThinking: 'Pensando…',
  fruteroStatusTools: 'Consultando catálogo…',
  fruteroStatusAnswering: 'Redactando respuesta…',
  fruteroCitations: 'Fuentes',
};

const en: Dictionary = {
  catalog: 'Catalog',
  cart: 'Cart',
  login: 'Sign in',
  logout: 'Sign out',
  admin: 'Admin',
  shop: 'Shop',
  productsCount: (n) => `${n} products. Priced per unit or by weight.`,
  searchPlaceholder: 'Search fruit…',
  allCategories: 'All',
  allModes: 'All',
  byUnit: 'By unit',
  byWeight: 'By weight',
  add: 'Add',
  adding: 'Adding…',
  added: 'Added',
  viewCart: 'View cart',
  outOfStock: 'Out of stock',
  estimatedAtWeigh: 'Estimated until weighed',
  remaining: (qty, unit) => `About ${qty} ${unit} left`,
  freshness: 'Just in. Best-before depends on the lot.',
  origin: 'Seasonal selection for this demo.',
  deliveryNote: 'Demo delivery: morning or afternoon in the city center.',
  minOrder: 'No minimum order in this demo.',
  goToCheckout: 'Go to checkout',
  emptyCart: 'Your cart is empty',
  emptyCartCta: 'Browse catalog',
  noResults: 'No matches found',
  clearFilters: 'Clear filters',
  seeCatalog: 'Browse catalog',
  checkout: 'Checkout',
  demoBadge: 'Demo · simulated payment',
  confirmOrder: 'Confirm order',
  processing: 'Processing…',
  guestEmail: 'Order email',
  subtotal: 'Subtotal',
  total: 'Total',
  estimateNote: 'Some lines are estimates until weighed.',
  heroTagline:
    'Fresh by unit or by weight. Pick, fill your cart, and confirm with simulated payment.',
  seeCatalogCta: 'Browse catalog',
  goToCartCta: 'Go to cart',
  footerHours: 'Hours (demo)',
  footerDelivery: 'Delivery',
  footerDemo: 'Portfolio demo · simulated payment',
  footerHoursBody: 'Mon–Sat 9:00–14:00 & 17:00–20:30\nSun 10:00–14:00',
  footerDeliveryBody:
    'Demo zone: downtown and nearby.\nFictional slot: morning or afternoon.',
  remove: 'Remove',
  quantity: 'Quantity',
  cartEmptyTitle: 'Your cart is empty',
  payNow: 'Checkout',
  language: 'Language',
  navLabel: 'Store navigation',
  cartItemsLabel: (n) => `${n} items in cart`,
  addToCart: 'Add to cart',
  backToCatalog: '← Back to catalog',
  retry: 'Retry',
  loading: 'Loading…',
  loadingCart: 'Loading cart…',
  loadingCheckout: 'Loading checkout…',
  emptyCartHint: 'Pick fruit from the catalog and come back to confirm your order.',
  estimated: 'estimated',
  estimatedShort: '(est.)',
  weightPriceNote: (unit) =>
    `The price per ${unit} is fixed; the line total is an estimate until the item is weighed.`,
  quantityUnit: (unit) => `Quantity (${unit})`,
  qtyHelper: (min, step, unit) => `From ${min} · in steps of ${step} ${unit}`,
  decreaseQty: 'Decrease quantity',
  increaseQty: 'Increase quantity',
  minimumLine: (qty, unit) => `Minimum ${qty} ${unit}`,
  productFallback: 'Product',
  summary: 'Summary',
  orderAs: 'Order as',
  guestEmailLabel: 'Email (guest)',
  backToCart: 'Back to cart',
  stepsLabel: 'Steps',
  stepDetails: 'Details',
  stepConfirmation: 'Confirmation',
  checkoutEmptyCart: 'Your cart is empty.',
  estimateCheckoutNote:
    'Includes estimated weight-based lines. The final amount may be adjusted when your order is prepared.',
  search: 'Search',
  categoriesLabel: 'Categories',
  saleModeLabel: 'Sale mode',
  quantityOf: (name) => `Quantity of ${name}`,
  errCouldNotAdd: 'Could not add item',
  errCouldNotLoadCart: 'Could not load cart',
  errCouldNotUpdate: 'Could not update',
  errCouldNotRemove: 'Could not remove',
  errCheckoutFailed: 'Checkout failed',
  errCatalogLoad: 'Could not load the catalog',
  errEnterEmail: 'Enter an email for the guest order',
  errInvalidEmail: 'Enter a valid email',
  fruteroName: 'El Frutero',
  fruteroSubtitle: 'Ask about prices, stock, or delivery',
  fruteroWelcome:
    'Hi! I am El Frutero. Ask me about fruit, prices, stock, or delivery windows. I only inform — I never place orders.',
  fruteroPlaceholder: 'What fruit are you looking for?',
  fruteroSend: 'Send',
  fruteroClose: 'Close chat',
  fruteroError: 'I could not reply just now. Please try again shortly.',
  fruteroStatusThinking: 'Thinking…',
  fruteroStatusTools: 'Checking the catalog…',
  fruteroStatusAnswering: 'Writing a reply…',
  fruteroCitations: 'Sources',
};

export const dictionaries: Record<Locale, Dictionary> = { es, en };

/** "€2,50/kg" style price using the locale currency format and localized unit label. */
export function formatUnitPriceLocalized(
  product: { priceCents: number; saleMode: 'UNIT' | 'WEIGHT'; unitLabel: string },
  locale: Locale,
): string {
  const unit = product.unitLabel || (product.saleMode === 'WEIGHT' ? 'kg' : 'ud');
  return `${formatMoney(product.priceCents, locale)}/${localizeUnitLabel(locale, unit)}`;
}

export function formatMoney(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100);
}
