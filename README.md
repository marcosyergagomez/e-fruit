# e-fruit

Demo de ecommerce de frutería para portfolio y demos con clientes.

Tienda online de ejemplo con catálogo de frutas, carrito y flujo de compra simulado. El dominio está modelado como plantilla reutilizable de e-commerce de productos frescos (venta por unidad y por peso, lotes con caducidad, import desde hoja de datos). En una fase posterior se añadirá un asistente LLM+RAG.

## Estado

Fase 1B: catálogo + cesta guest + checkout con pago simulado (`/cart`, `/checkout`, `/orders/[orderNumber]`).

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

- Storefront: http://localhost:3000
- API: http://localhost:4000/health

Cuentas demo (tras seed): `admin@e-fruit.demo` / `admin123`, `cliente@e-fruit.demo` / `cliente123`.

## Documentación

- [Guía de proyecto y plan por fases](docs/PROJECT.md)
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
