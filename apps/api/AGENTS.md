# AGENTS.md — API / Backend

## Rol

Fuente de verdad de reglas de negocio, persistencia y auth.
La UI no calcula precios finales ni stock: consulta la API.

## Capas (obligatorio)

`routes/controllers` → `use-cases/services` → `repositories` → Prisma

- **Routes:** HTTP, authz, mapeo DTO ↔ domain; sin reglas de precio/stock.
- **Services:** pricing, inventory (FIFO), cart, checkout, catalog import.
- **Repos:** queries/mutations Prisma únicamente.

## Dominio crítico

- **PricingService:** `UNIT` → price × qty; `WEIGHT` → pricePerKg × kg (estimado).
- **InventoryService:** reservar/confirmar/liberar; descontar lotes por `expiresAt` ASC.
- **CatalogImportService:** parse sheet → upsert Category/Product/Lot; reporte de errores por fila.
- **CheckoutService:** guest o user; crear Order + Payment(`simulated`); transición de estados idempotente.

## Contratos

- Schemas Zod en `packages/shared`; versionar breaking changes.
- Errores tipados (`NotFound`, `Validation`, `Conflict`/`InsufficientStock`).
- IDs opacos; timestamps ISO; money en céntimos enteros (minor units).

## AuthZ

- **ADMIN:** mutaciones de catálogo, import, gestión de pedidos.
- **CUSTOMER** (auth): sus pedidos y perfil.
- **Guest:** cart/checkout con `cartId`/session firmada; no ver pedidos de otros.

## Sheet import

Columnas canónicas documentadas en docs (`sku`, `name`, `category`, `saleMode`, `unit`, `price`, `stock`, `expiresAt`, …).
Validar fila a fila; transacción por lote de import; no fallar todo el archivo por una fila si se puede reportar parcial.

## Testing

- Unit: pricing, FIFO, import mapping.
- Integration: checkout + stock reservation con DB de test.
- No mockear reglas de dominio con atajos que oculten bugs de inventario.

## Boundaries backend

**Ask first:** índices/schema, jobs async, storage de ficheros, provider de email.

**Never:** lógica de UI aquí; escribir en DB desde el LLM (El Frutero = read tools only).
