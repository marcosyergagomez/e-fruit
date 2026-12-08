import { SaleMode } from '@prisma/client';

export type SeedProduct = {
  sku: string;
  name: string;
  slug: string;
  description: string;
  categorySlug: string;
  saleMode: SaleMode;
  unitLabel: string;
  priceCents: number;
  minQty: number;
  stepQty: number;
  maxQty: number | null;
  imageUrl: string;
  lots: Array<{ quantity: number; expiresInDays: number | null }>;
};

const img = (photoId: string) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=800&q=80`;

export const seedCategories = [
  { name: 'Frutas de pepita', slug: 'frutas-pepita' },
  { name: 'Cítricos', slug: 'citricos' },
  { name: 'Frutos rojos', slug: 'frutos-rojos' },
  { name: 'Tropicales', slug: 'tropicales' },
  { name: 'Frutas de hueso', slug: 'frutas-hueso' },
  { name: 'Melones y sandías', slug: 'melones' },
] as const;

/** 50 fruit products with Unsplash photos for the demo catalog. */
export const seedProducts: SeedProduct[] = [
  { sku: 'FRUT-001', name: 'Manzana Fuji', slug: 'manzana-fuji', description: 'Manzana crujiente y dulce.', categorySlug: 'frutas-pepita', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 45, minQty: 1, stepQty: 1, maxQty: 20, imageUrl: img('photo-1560806887-1e4cd0b6cbd6'), lots: [{ quantity: 60, expiresInDays: 6 }, { quantity: 80, expiresInDays: 14 }] },
  { sku: 'FRUT-002', name: 'Manzana Golden', slug: 'manzana-golden', description: 'Manzana dorada suave.', categorySlug: 'frutas-pepita', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 42, minQty: 1, stepQty: 1, maxQty: 20, imageUrl: img('photo-1570913149827-d2ac84ab3f9a'), lots: [{ quantity: 100, expiresInDays: 12 }] },
  { sku: 'FRUT-003', name: 'Manzana Granny Smith', slug: 'manzana-granny-smith', description: 'Manzana verde ácida.', categorySlug: 'frutas-pepita', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 48, minQty: 1, stepQty: 1, maxQty: 20, imageUrl: img('photo-1567306226416-28f0efdc88ce'), lots: [{ quantity: 50, expiresInDays: 8 }, { quantity: 60, expiresInDays: 18 }] },
  { sku: 'FRUT-004', name: 'Pera Conference', slug: 'pera-conference', description: 'Pera jugosa de temporada.', categorySlug: 'frutas-pepita', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 55, minQty: 1, stepQty: 1, maxQty: 24, imageUrl: img('photo-1514756331096-242fdeb70d4a'), lots: [{ quantity: 90, expiresInDays: 8 }] },
  { sku: 'FRUT-005', name: 'Pera Williams', slug: 'pera-williams', description: 'Pera aromática a peso.', categorySlug: 'frutas-pepita', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 280, minQty: 0.5, stepQty: 0.5, maxQty: 5, imageUrl: img('photo-1615485925600-97237c4fc1ec'), lots: [{ quantity: 40, expiresInDays: 7 }] },
  { sku: 'FRUT-006', name: 'Membrillo', slug: 'membrillo', description: 'Membrillo para cocinar.', categorySlug: 'frutas-pepita', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 140, minQty: 1, stepQty: 1, maxQty: 8, imageUrl: img('photo-1601004890684-d8cbf935f1d1'), lots: [{ quantity: 20, expiresInDays: 14 }] },
  { sku: 'FRUT-007', name: 'Granada', slug: 'granada', description: 'Granada entera.', categorySlug: 'frutas-pepita', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 160, minQty: 1, stepQty: 1, maxQty: 10, imageUrl: img('photo-1601493700631-2b16ec4b5073'), lots: [{ quantity: 30, expiresInDays: 12 }] },
  { sku: 'FRUT-008', name: 'Caqui', slug: 'caqui', description: 'Caqui maduro.', categorySlug: 'frutas-pepita', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 95, minQty: 1, stepQty: 1, maxQty: 12, imageUrl: img('photo-1606313564200-e75d5e30476c'), lots: [{ quantity: 28, expiresInDays: 5 }] },
  { sku: 'FRUT-009', name: 'Naranja de mesa', slug: 'naranja-mesa', description: 'Naranja dulce a peso.', categorySlug: 'citricos', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 190, minQty: 0.5, stepQty: 0.5, maxQty: 10, imageUrl: img('photo-1547514701-42782101795e'), lots: [{ quantity: 40, expiresInDays: 8 }, { quantity: 50, expiresInDays: 16 }] },
  { sku: 'FRUT-010', name: 'Naranja para zumo', slug: 'naranja-zumo', description: 'Naranja jugosa para exprimir.', categorySlug: 'citricos', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 160, minQty: 1, stepQty: 0.5, maxQty: 12, imageUrl: img('photo-1582979512210-99b6a53386f9'), lots: [{ quantity: 80, expiresInDays: 10 }] },
  { sku: 'FRUT-011', name: 'Limón', slug: 'limon', description: 'Limón fresco por unidad.', categorySlug: 'citricos', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 30, minQty: 1, stepQty: 1, maxQty: 40, imageUrl: img('photo-1590502593747-42a996133562'), lots: [{ quantity: 120, expiresInDays: 12 }] },
  { sku: 'FRUT-012', name: 'Lima', slug: 'lima', description: 'Lima ácida.', categorySlug: 'citricos', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 40, minQty: 1, stepQty: 1, maxQty: 30, imageUrl: img('photo-1590502593747-42a996133562'), lots: [{ quantity: 70, expiresInDays: 9 }] },
  { sku: 'FRUT-013', name: 'Mandarina', slug: 'mandarina', description: 'Mandarina fácil de pelar.', categorySlug: 'citricos', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 210, minQty: 0.5, stepQty: 0.5, maxQty: 8, imageUrl: img('photo-1608030609295-a579c4c8a5d8'), lots: [{ quantity: 45, expiresInDays: 7 }] },
  { sku: 'FRUT-014', name: 'Clementina', slug: 'clementina', description: 'Clementina dulce.', categorySlug: 'citricos', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 230, minQty: 0.5, stepQty: 0.5, maxQty: 8, imageUrl: img('photo-1611080626919-7cf5a9dbab5b'), lots: [{ quantity: 38, expiresInDays: 6 }] },
  { sku: 'FRUT-015', name: 'Pomelo rosa', slug: 'pomelo-rosa', description: 'Pomelo fresco por pieza.', categorySlug: 'citricos', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 120, minQty: 1, stepQty: 1, maxQty: 12, imageUrl: img('photo-1557800636-894a64c1696f'), lots: [{ quantity: 40, expiresInDays: 11 }] },
  { sku: 'FRUT-016', name: 'Toronja', slug: 'toronja', description: 'Toronja amarilla.', categorySlug: 'citricos', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 130, minQty: 1, stepQty: 1, maxQty: 10, imageUrl: img('photo-1557800636-894a64c1696f'), lots: [{ quantity: 32, expiresInDays: 10 }] },
  { sku: 'FRUT-017', name: 'Fresas', slug: 'fresas', description: 'Bandeja de fresas.', categorySlug: 'frutos-rojos', saleMode: SaleMode.UNIT, unitLabel: 'bandeja', priceCents: 280, minQty: 1, stepQty: 1, maxQty: 10, imageUrl: img('photo-1464965911861-746a04b4bca6'), lots: [{ quantity: 36, expiresInDays: 2 }] },
  { sku: 'FRUT-018', name: 'Fresa alpine', slug: 'fresa-alpine', description: 'Fresitas en tarrina.', categorySlug: 'frutos-rojos', saleMode: SaleMode.UNIT, unitLabel: 'tarrina', priceCents: 390, minQty: 1, stepQty: 1, maxQty: 6, imageUrl: img('photo-1464965911861-746a04b4bca6'), lots: [{ quantity: 16, expiresInDays: 2 }] },
  { sku: 'FRUT-019', name: 'Frambuesas', slug: 'frambuesas', description: 'Tarrina de frambuesas.', categorySlug: 'frutos-rojos', saleMode: SaleMode.UNIT, unitLabel: 'tarrina', priceCents: 320, minQty: 1, stepQty: 1, maxQty: 8, imageUrl: img('photo-1577069861033-55d04cec4ef5'), lots: [{ quantity: 28, expiresInDays: 2 }] },
  { sku: 'FRUT-020', name: 'Arándanos', slug: 'arandanos', description: 'Tarrina de arándanos.', categorySlug: 'frutos-rojos', saleMode: SaleMode.UNIT, unitLabel: 'tarrina', priceCents: 350, minQty: 1, stepQty: 1, maxQty: 8, imageUrl: img('photo-1498557850523-fd3d83548b5e'), lots: [{ quantity: 30, expiresInDays: 4 }] },
  { sku: 'FRUT-021', name: 'Moras', slug: 'moras', description: 'Moras frescas.', categorySlug: 'frutos-rojos', saleMode: SaleMode.UNIT, unitLabel: 'tarrina', priceCents: 340, minQty: 1, stepQty: 1, maxQty: 8, imageUrl: img('photo-1615485290382-441e4d049cb5'), lots: [{ quantity: 22, expiresInDays: 2 }] },
  { sku: 'FRUT-022', name: 'Cerezas', slug: 'cerezas', description: 'Cerezas dulces a peso.', categorySlug: 'frutos-rojos', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 690, minQty: 0.25, stepQty: 0.25, maxQty: 3, imageUrl: img('photo-1528821128474-27f963b062bf'), lots: [{ quantity: 18, expiresInDays: 3 }] },
  { sku: 'FRUT-023', name: 'Uva blanca', slug: 'uva-blanca', description: 'Uva de mesa a peso.', categorySlug: 'frutos-rojos', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 320, minQty: 0.25, stepQty: 0.25, maxQty: 5, imageUrl: img('photo-1537640538966-79f369143f8f'), lots: [{ quantity: 15, expiresInDays: 4 }, { quantity: 20, expiresInDays: 8 }] },
  { sku: 'FRUT-024', name: 'Uva negra', slug: 'uva-negra', description: 'Uva negra dulce.', categorySlug: 'frutos-rojos', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 340, minQty: 0.25, stepQty: 0.25, maxQty: 5, imageUrl: img('photo-1599819177701-815c3f3c5c8e'), lots: [{ quantity: 22, expiresInDays: 5 }] },
  { sku: 'FRUT-025', name: 'Uva moscatel', slug: 'uva-moscatel', description: 'Uva moscatel aromática.', categorySlug: 'frutos-rojos', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 450, minQty: 0.25, stepQty: 0.25, maxQty: 4, imageUrl: img('photo-1537640538966-79f369143f8f'), lots: [{ quantity: 14, expiresInDays: 4 }] },
  { sku: 'FRUT-026', name: 'Plátano de Canarias', slug: 'platano-canarias', description: 'Plátano maduro por pieza.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 35, minQty: 1, stepQty: 1, maxQty: 30, imageUrl: img('photo-1571771894821-ce9b6c11b08e'), lots: [{ quantity: 50, expiresInDays: 3 }, { quantity: 70, expiresInDays: 6 }] },
  { sku: 'FRUT-027', name: 'Banana ecológica', slug: 'banana-ecologica', description: 'Banana ecológica a peso.', categorySlug: 'tropicales', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 220, minQty: 0.5, stepQty: 0.5, maxQty: 6, imageUrl: img('photo-1603833665858-e61d17a86224'), lots: [{ quantity: 35, expiresInDays: 5 }] },
  { sku: 'FRUT-028', name: 'Aguacate Hass', slug: 'aguacate-hass', description: 'Aguacate Hass a peso.', categorySlug: 'tropicales', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 690, minQty: 0.25, stepQty: 0.25, maxQty: 3, imageUrl: img('photo-1523049673857-eb18f1d7b578'), lots: [{ quantity: 10, expiresInDays: 5 }, { quantity: 12, expiresInDays: 9 }] },
  { sku: 'FRUT-029', name: 'Mango', slug: 'mango', description: 'Mango maduro por pieza.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 220, minQty: 1, stepQty: 1, maxQty: 12, imageUrl: img('photo-1553279768-865429fa0078'), lots: [{ quantity: 36, expiresInDays: 5 }] },
  { sku: 'FRUT-030', name: 'Piña', slug: 'pina', description: 'Piña entera madura.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 250, minQty: 1, stepQty: 1, maxQty: 6, imageUrl: img('photo-1550258987-190a2d41a8ba'), lots: [{ quantity: 20, expiresInDays: 6 }] },
  { sku: 'FRUT-031', name: 'Papaya', slug: 'papaya', description: 'Papaya tropical.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 290, minQty: 1, stepQty: 1, maxQty: 6, imageUrl: img('photo-1617112848923-cc2234396a8d'), lots: [{ quantity: 16, expiresInDays: 4 }] },
  { sku: 'FRUT-032', name: 'Kiwi', slug: 'kiwi', description: 'Kiwi verde por unidad.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 50, minQty: 1, stepQty: 1, maxQty: 20, imageUrl: img('photo-1585059895524-72359dd6055a'), lots: [{ quantity: 80, expiresInDays: 10 }] },
  { sku: 'FRUT-033', name: 'Kiwi gold', slug: 'kiwi-gold', description: 'Kiwi dorado dulce.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 70, minQty: 1, stepQty: 1, maxQty: 16, imageUrl: img('photo-1585059895524-72359dd6055a'), lots: [{ quantity: 40, expiresInDays: 8 }] },
  { sku: 'FRUT-034', name: 'Coco', slug: 'coco', description: 'Coco fresco entero.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 310, minQty: 1, stepQty: 1, maxQty: 6, imageUrl: img('photo-1580983218765-2ce8a4b7a9a0'), lots: [{ quantity: 18, expiresInDays: 14 }] },
  { sku: 'FRUT-035', name: 'Maracuyá', slug: 'maracuya', description: 'Fruta de la pasión.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 90, minQty: 1, stepQty: 1, maxQty: 15, imageUrl: img('photo-1606313564200-e75d5e30476c'), lots: [{ quantity: 40, expiresInDays: 7 }] },
  { sku: 'FRUT-036', name: 'Pitaya', slug: 'pitaya', description: 'Dragon fruit por pieza.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 380, minQty: 1, stepQty: 1, maxQty: 8, imageUrl: img('photo-1527325678964-715741edc9c1'), lots: [{ quantity: 14, expiresInDays: 5 }] },
  { sku: 'FRUT-037', name: 'Guayaba', slug: 'guayaba', description: 'Guayaba aromática.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 150, minQty: 1, stepQty: 1, maxQty: 12, imageUrl: img('photo-1601493700631-2b16ec4b5073'), lots: [{ quantity: 24, expiresInDays: 4 }] },
  { sku: 'FRUT-038', name: 'Lichi', slug: 'lichi', description: 'Lichis frescos a peso.', categorySlug: 'tropicales', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 890, minQty: 0.25, stepQty: 0.25, maxQty: 2, imageUrl: img('photo-1599599810769-bcde5a160d32'), lots: [{ quantity: 8, expiresInDays: 3 }] },
  { sku: 'FRUT-039', name: 'Chirimoya', slug: 'chirimoya', description: 'Chirimoya cremosa.', categorySlug: 'tropicales', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 280, minQty: 1, stepQty: 1, maxQty: 8, imageUrl: img('photo-1601493700631-2b16ec4b5073'), lots: [{ quantity: 18, expiresInDays: 4 }] },
  { sku: 'FRUT-040', name: 'Melocotón', slug: 'melocoton', description: 'Melocotón maduro.', categorySlug: 'frutas-hueso', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 80, minQty: 1, stepQty: 1, maxQty: 16, imageUrl: img('photo-1629828874514-75e41419521e'), lots: [{ quantity: 50, expiresInDays: 4 }] },
  { sku: 'FRUT-041', name: 'Nectarina', slug: 'nectarina', description: 'Nectarina jugosa.', categorySlug: 'frutas-hueso', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 85, minQty: 1, stepQty: 1, maxQty: 16, imageUrl: img('photo-1601004890684-d8cbf935f1d1'), lots: [{ quantity: 45, expiresInDays: 4 }] },
  { sku: 'FRUT-042', name: 'Albaricoque', slug: 'albaricoque', description: 'Albaricoques a peso.', categorySlug: 'frutas-hueso', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 420, minQty: 0.25, stepQty: 0.25, maxQty: 4, imageUrl: img('photo-1595475207225-487b1a0c0e8e'), lots: [{ quantity: 20, expiresInDays: 3 }] },
  { sku: 'FRUT-043', name: 'Ciruela roja', slug: 'ciruela-roja', description: 'Ciruela roja dulce.', categorySlug: 'frutas-hueso', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 45, minQty: 1, stepQty: 1, maxQty: 20, imageUrl: img('photo-1601004890684-d8cbf935f1d1'), lots: [{ quantity: 70, expiresInDays: 5 }] },
  { sku: 'FRUT-044', name: 'Ciruela Claudia', slug: 'ciruela-claudia', description: 'Ciruela Claudia a peso.', categorySlug: 'frutas-hueso', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 360, minQty: 0.5, stepQty: 0.5, maxQty: 4, imageUrl: img('photo-1560806887-1e4cd0b6cbd6'), lots: [{ quantity: 25, expiresInDays: 5 }] },
  { sku: 'FRUT-045', name: 'Paraguaya', slug: 'paraguaya', description: 'Paraguayo / flat peach.', categorySlug: 'frutas-hueso', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 75, minQty: 1, stepQty: 1, maxQty: 16, imageUrl: img('photo-1601004890684-d8cbf935f1d1'), lots: [{ quantity: 40, expiresInDays: 4 }] },
  { sku: 'FRUT-046', name: 'Higo fresco', slug: 'higo-fresco', description: 'Higos frescos a peso.', categorySlug: 'frutas-hueso', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 780, minQty: 0.25, stepQty: 0.25, maxQty: 2, imageUrl: img('photo-1601004890684-d8cbf935f1d1'), lots: [{ quantity: 10, expiresInDays: 2 }] },
  { sku: 'FRUT-047', name: 'Sandía', slug: 'sandia', description: 'Sandía entera.', categorySlug: 'melones', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 450, minQty: 1, stepQty: 1, maxQty: 3, imageUrl: img('photo-1587049352846-4a222e784d38'), lots: [{ quantity: 12, expiresInDays: 6 }] },
  { sku: 'FRUT-048', name: 'Sandía por trozos', slug: 'sandia-trozos', description: 'Sandía cortada a peso.', categorySlug: 'melones', saleMode: SaleMode.WEIGHT, unitLabel: 'kg', priceCents: 180, minQty: 0.5, stepQty: 0.5, maxQty: 5, imageUrl: img('photo-1563114773-84221bd62daa'), lots: [{ quantity: 30, expiresInDays: 2 }] },
  { sku: 'FRUT-049', name: 'Melón piel de sapo', slug: 'melon-piel-sapo', description: 'Melón entero dulce.', categorySlug: 'melones', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 390, minQty: 1, stepQty: 1, maxQty: 4, imageUrl: img('photo-1571575173700-afb9492e6efa'), lots: [{ quantity: 15, expiresInDays: 7 }] },
  { sku: 'FRUT-050', name: 'Melón cantalupo', slug: 'melon-cantalupo', description: 'Cantalupo aromático.', categorySlug: 'melones', saleMode: SaleMode.UNIT, unitLabel: 'ud', priceCents: 320, minQty: 1, stepQty: 1, maxQty: 4, imageUrl: img('photo-1571575173700-afb9492e6efa'), lots: [{ quantity: 12, expiresInDays: 5 }] },
];

if (seedProducts.length !== 50) {
  throw new Error(`Expected 50 seed products, got ${seedProducts.length}`);
}
