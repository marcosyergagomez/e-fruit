# e-fruit — Guía de proyecto

## Propósito

Plantilla de e-commerce de productos frescos (demo: frutería) para portafolio y demos con clientes.
Fase 1: tienda funcional. Fase 2: asistente LLM+RAG. El dominio es configurable para reutilizar como e-commerce genérico.

## Audiencia

- Reclutadores/CTOs (calidad de código y arquitectura)
- Clientes (demo en web propia)
- Agentes de coding (`AGENTS.md`)

## Principios

- SOLID, DRY, una responsabilidad por función/módulo
- Contratos explícitos (Zod) en el borde de la API
- Domain logic fuera de handlers/UI
- Sin secretos en el repo; `.env.example` documentado
- Cada integración externa: breve análisis (objetivo, riesgo, alternativa, rollback) en `docs/integrations/`

## Dominio (MVP frutería)

- Productos con venta por unidad y por peso
- Categorías, precios, stock vendible, lotes con caducidad (FIFO)
- Import/sync desde hoja de datos (CSV/XLSX; Sheet opcional)
- Cesta, checkout invitado o registrado, pago simulado
- Admin único; compradores user/guest

### Requisitos típicos de frutería (modelo)

| Concepto | Comportamiento |
| --- | --- |
| Modo de venta | `UNIT` (pieza/bandeja) y `WEIGHT` (€/kg o €/g) |
| Cantidad | `minQty`, `stepQty`, `maxQty` por producto |
| Precio estimado | En peso: total estimado en cesta; copy de que el peso final puede ajustarse |
| Stock | Stock **vendible** ≠ físico; reservas al confirmar pedido |
| Lotes | `InventoryLot` con `expiresAt`, FIFO al descontar |
| Categorías | Árbol simple (`Category` + `parentId`) |
| Estados de producto | `draft` / `published` / `out_of_season` / `archived` |
| Catálogo sheet | Columnas canónicas mapeables; import genera/actualiza productos + stock |
| Checkout | Guest checkout + cuenta; pago `simulated` → pedido `paid` |
| Admin | Un solo rol: CRUD productos, import sheet, pedidos, stock |

## Arquitectura objetivo

```text
e-fruit/
  AGENTS.md
  docs/PROJECT.md
  apps/web/          # Next.js storefront + admin UI
  apps/api/          # HTTP API + domain services
  packages/db/       # Prisma schema + migrations
  packages/shared/   # Zod schemas, enums, DTOs
```

```text
CatalogSheet (CSV/XLSX) → Admin UI → API → PostgreSQL
Storefront → API → PostgreSQL
Phase 2 RAG → API (read) + DB
```

## Fases

### Fase 0 — Foundations

Monorepo, lint/format, CI básico, Prisma schema, seed, `.env.example`, README orientado a reclutadores.

**Estado:** scaffold listo (`apps/web`, `apps/api`, `packages/db`, `packages/shared`). Migraciones y seed listos; aplicación local documentada en README (`pnpm db:generate` → `pnpm db:migrate` → `pnpm db:seed`). Ver `docs/integrations/postgresql.md`.

### Fase 1A — Catálogo y admin

Modelo Product/Category/Lot; import sheet; CRUD admin; publicación de catálogo.

**Estado:** implementado en API (`/products`, `/categories`, `/admin/*`) y web (`/catalog`, `/admin`). Auth demo con `DEMO_ADMIN_TOKEN`. Ver `docs/catalog-sheet.md`. Requiere PostgreSQL migrado + seed para datos demo.

### Fase 1B — Tienda y checkout

Listado/detalle/filtros; cesta (unit+weight); auth (credenciales demo) + guest; checkout; pedidos; pago simulado; emails opcionales mock.

**Estado:** cesta guest (`x-guest-key` / localStorage) o usuario autenticado; checkout simulado (`Payment SIMULATED` → `Order PAID`); confirmación por `orderNumber` + `accessToken`. Login demo CUSTOMER/ADMIN (`POST /auth/login`). Admin: productos (CRUD), import CSV, pedidos (transiciones + ajuste de peso). Email mock in-memory tras checkout (`GET /admin/emails`; ver `docs/integrations/email-mock.md`).

### Fase 1C — Calidad demo

E2E flujos críticos; seed rico; hardening demo (rate limit básico, validación); deploy demo.

**Estado:** seed multi-categoría (UNIT+WEIGHT + lotes FIFO), rate limit in-memory, `guestEmail` Zod, nav tienda, smoke Playwright en `apps/web` (skip local si API unhealthy; en CI falla). CI: unit + integración API con Postgres + job E2E (seed + API/web + Playwright). CSV muestra en `docs/samples/catalog-sample.csv`. Demo pública en `https://marcosyergagomez.com/efruit` (`deploy/docker-compose.prod.yml`, Caddy del VPS). Bandeja mock en `/admin/emails`.

### Fase 2 — Agente IA

Ingesta RAG (productos, stock, SLAs entrega); chat UI; tool-calling a API de lectura; guardrails (solo lectura comercial); evaluación básica de respuestas.

**Estado:** asistente **El Frutero** (`POST /chat` SSE + widget flotante). RAG en Postgres (`DocumentChunk` + pgvector), embeddings/chat con Gemini free (`GEMINI_API_KEY`). Tools de solo lectura con authz guest/CUSTOMER/ADMIN. Docs: `docs/integrations/gemini.md`, `docs/ai/delivery-sla.md`. Reindex: `pnpm db:rag-ingest` o `POST /admin/rag/reindex`.

### Fuera de alcance (por ahora)

Pasarela real, multi-almacén, suscripciones, app móvil nativa, multi-tenant SaaS completo.

## Modelo de datos (núcleo)

- `User` — role: `ADMIN` | `CUSTOMER`
- `Category` — árbol con `parentId`
- `Product` — `saleMode`, unit, price, steps de cantidad, estado
- `InventoryLot` — `expiresAt`, qty; descuento FIFO
- `Cart` / `CartItem`
- `Order` / `OrderItem`
- `Payment` — provider: `simulated`
- `CatalogImport` — job de importación desde hoja

## Personalización plantilla

- Branding y copy vía config
- Vocabulario “fruta” solo en seed/demo theme
- Sale modes y unidades extensibles por enum/config

## Criterios de “listo para portafolio”

- README con arquitectura y capturas
- `AGENTS.md` al día
- Al menos un flujo E2E verde
- Demo pública estable
- Código tipado sin `any` injustificado

## Documentación relacionada

- [AGENTS.md](../AGENTS.md) — reglas globales para agentes
- [apps/api/AGENTS.md](../apps/api/AGENTS.md) — backend
- [apps/web/AGENTS.md](../apps/web/AGENTS.md) — frontend
- `docs/integrations/` — análisis por integración externa ([PostgreSQL](integrations/postgresql.md), [Unsplash](integrations/unsplash.md))
