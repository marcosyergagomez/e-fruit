# e-fruit

Demo de ecommerce de frutería para portfolio y demos con clientes.

Tienda online de ejemplo con catálogo de frutas, carrito y flujo de compra simulado. El dominio está modelado como plantilla reutilizable de e-commerce de productos frescos (venta por unidad y por peso, lotes con caducidad, import desde hoja de datos). En una fase posterior se añadirá un asistente LLM+RAG.

## Estado

Fase 1C+: seed rico, login demo (CUSTOMER/ADMIN), admin de pedidos con ajuste de peso, filtros de catálogo, rate limit, checkout guest o autenticado, smoke E2E local.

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

El seed carga **50 frutas con fotos** (Unsplash) para una demo visual de e-commerce.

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

Cuentas demo (tras seed, vía `/login`): `admin@e-fruit.demo` / `admin123`, `cliente@e-fruit.demo` / `cliente123`.
El admin de la UI usa sesión firmada (no token público en el browser).

## Flujo demo feliz

1. Abrir [Catálogo](http://localhost:3000/catalog) y elegir un producto UNIT o WEIGHT.
2. Añadir a la cesta (guest key en `localStorage`).
3. Revisar cantidades en [Cesta](http://localhost:3000/cart) → Checkout.
4. Introducir email invitado válido y confirmar pago **simulado**.
5. Ver confirmación en `/orders/[orderNumber]`.
6. (Opcional) Admin → Importar CSV de ejemplo: [`docs/samples/catalog-sample.csv`](docs/samples/catalog-sample.csv).

## CI / testing

- Unit (sin Postgres): `pnpm --filter @e-fruit/api test` y `pnpm --filter @e-fruit/shared test`.
- Integración API (FIFO/checkout): requiere `RUN_INTEGRATION=1` y `DATABASE_URL` apuntando a Postgres migrado:

```bash
# Postgres local arriba + migrate aplicado
# PowerShell: $env:RUN_INTEGRATION=1
RUN_INTEGRATION=1 pnpm --filter @e-fruit/api test:integration
```

CI (GitHub Actions) levanta Postgres 16, aplica `prisma migrate deploy`, corre unit + integración. E2E no está en CI.

## E2E (local, no CI)

Playwright smoke en `apps/web`: se **omite** si `GET /health` no responde.

```bash
pnpm --filter @e-fruit/web test:e2e:install
# Con `pnpm dev` en marcha:
pnpm test:e2e
```

## Documentación

- [Guía de proyecto y plan por fases](docs/PROJECT.md)
- [Hoja de catálogo CSV](docs/catalog-sheet.md)
- [AGENTS.md](AGENTS.md) — reglas globales
- [AGENTS.md backend](apps/api/AGENTS.md)
- [AGENTS.md frontend](apps/web/AGENTS.md)

## Arquitectura

```text
apps/web      → Next.js (storefront + admin)
apps/api      → Hono API + domain services
packages/db   → Prisma + PostgreSQL
packages/shared → Zod / tipos compartidos
```

## Autor

[marcosyergagomez](https://github.com/marcosyergagomez)
