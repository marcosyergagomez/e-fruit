# e-fruit

[![CI](https://github.com/marcosyergagomez/e-fruit/actions/workflows/ci.yml/badge.svg)](https://github.com/marcosyergagomez/e-fruit/actions/workflows/ci.yml)

Demo de ecommerce de frutería para portfolio y demos con clientes.

Tienda online de ejemplo con catálogo, carrito y compra simulada. El dominio es una **plantilla reutilizable** de e-commerce de productos frescos: venta por unidad y por peso, lotes con caducidad (FIFO), import CSV y admin de pedidos. Fase 2 (planificada): asistente LLM+RAG de solo lectura.

**Demo pública:** [https://marcosyergagomez.com/efruit](https://marcosyergagomez.com/efruit) (catálogo con seed de 50 productos). Admin → Emails muestra la confirmación mock.

## Capturas

| Inicio | Catálogo |
| --- | --- |
| ![Inicio](docs/screenshots/home.png) | ![Catálogo](docs/screenshots/catalog.png) |

| Cesta | Emails mock |
| --- | --- |
| ![Cesta](docs/screenshots/cart.png) | ![Emails](docs/screenshots/emails.png) |

## Qué demuestra

- Catálogo UNIT/WEIGHT, stock vendible por lotes, checkout guest o login demo
- Pago simulado → pedido `PAID`, confirmación con `orderNumber` + token
- Admin: CRUD productos, import CSV, fulfillment (estado + ajuste de peso)
- Email mock in-memory tras checkout (`GET /admin/emails`)
- CI verde: typecheck, unit, integración API con Postgres real

## Stack

| Capa | Tecnología |
| --- | --- |
| Storefront / admin | Next.js App Router, TypeScript, Tailwind |
| API | Hono, servicios de dominio, Zod en el borde |
| Datos | Prisma + PostgreSQL |
| Contratos | `@e-fruit/shared` (schemas / enums) |
| Monorepo | pnpm workspaces |

## Arquitectura

```text
apps/web         → Next.js (storefront + admin)
apps/api         → Hono API + domain/services/repos
packages/db      → Prisma schema, migraciones, seed
packages/shared  → Zod / tipos / enums de dominio
```

Flujo feliz: **catálogo → cesta (`x-guest-key`) → checkout simulado → pedido PAID → email mock**. Stock se reserva/confirma FIFO dentro de la misma transacción.

## Estado

Fase 1C en curso: seed (50 frutas + fotos Unsplash), auth demo, rate limit, smoke Playwright local, CI con Postgres + tests de integración. Deploy público pendiente.

## Setup local

Requisitos: Node 22+, pnpm 9, PostgreSQL.

```bash
pnpm install
cp .env.example .env
# Ajusta DATABASE_URL y luego:
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## URLs demo (local)

| Superficie | URL |
| --- | --- |
| Storefront | http://localhost:3000 |
| Catálogo | http://localhost:3000/catalog |
| Cesta | http://localhost:3000/cart |
| Checkout | http://localhost:3000/checkout |
| Login | http://localhost:3000/login |
| Admin pedidos | http://localhost:3000/admin/orders |
| Admin productos | http://localhost:3000/admin/products |
| Admin import CSV | http://localhost:3000/admin/import |
| API health | http://localhost:4000/health |
| Bandeja email mock | `GET http://localhost:4000/admin/emails` (Bearer admin) |

Cuentas demo (tras seed, vía `/login`): `admin@e-fruit.demo` / `admin123`, `cliente@e-fruit.demo` / `cliente123`.

## Flujo demo feliz

1. Abrir [Catálogo](http://localhost:3000/catalog) y elegir un producto UNIT o WEIGHT.
2. Añadir a la cesta (guest key en `localStorage`).
3. Revisar cantidades en [Cesta](http://localhost:3000/cart) → Checkout.
4. Introducir email invitado válido y confirmar pago **simulado**.
5. Ver confirmación en `/orders/[orderNumber]`.
6. (Opcional) Admin → Importar CSV: [`docs/samples/catalog-sample.csv`](docs/samples/catalog-sample.csv).
7. (Opcional) Inspeccionar email mock en `GET /admin/emails`.

## CI / testing

- Unit (sin Postgres): `pnpm --filter @e-fruit/api test` · `pnpm --filter @e-fruit/shared test`
- Integración API (FIFO/checkout):

```bash
# Postgres migrado + flag
RUN_INTEGRATION=1 pnpm --filter @e-fruit/api test:integration
```

- E2E local (Playwright; skip si API unhealthy):

```bash
pnpm --filter @e-fruit/web test:e2e:install
pnpm test:e2e
```

CI (GitHub Actions): job `checks` (Postgres → migrate → typecheck/lint → unit + integración) y job `e2e` (seed → API + web → Playwright smoke; falla si API unhealthy).

## Documentación

- [Guía de proyecto y fases](docs/PROJECT.md)
- [Hoja de catálogo CSV](docs/catalog-sheet.md)
- [Integraciones](docs/integrations/) — PostgreSQL, Unsplash, email mock, deploy
- [AGENTS.md](AGENTS.md) · [API](apps/api/AGENTS.md) · [Web](apps/web/AGENTS.md)

## Autor

[Marcos Yerga Gómez](https://github.com/marcosyergagomez)
