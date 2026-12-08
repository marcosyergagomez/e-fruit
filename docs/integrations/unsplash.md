# Integración: Unsplash (imágenes demo)

## Objetivo

URLs CDN de Unsplash en el seed (`packages/db/prisma/seed-products.ts`) para fotos de productos en la demo visual del storefront. No hay API key ni SDK: solo `imageUrl` estáticas apuntando a `images.unsplash.com`. Next.js permite el hostname en `apps/web/next.config.ts`.

## Datos

- Campo `Product.imageUrl` (string URL opcional).
- Formato seed: `https://images.unsplash.com/{photoId}?auto=format&fit=crop&w=800&q=80`.
- Import CSV/admin puede sobrescribir `imageUrl` por fila.

## Riesgos

- **Disponibilidad:** hotlink a CDN de terceros; si Unsplash cambia rutas o rate-limita, las imágenes fallan en la UI.
- **Licensing (demo):** uso aceptable para portfolio/demo; no asumir derechos comerciales permanentes sin revisar términos Unsplash vigentes.
- **Privacidad/branding:** fotos genéricas de stock; no representan inventario real del cliente.
- Sin fallback local: rotura visual si la red o el CDN fallan.

## Rollback

- Sustituir `imageUrl` del seed por assets locales bajo `apps/web/public/` (o vacío/`null`).
- Quitar `images.unsplash.com` de `next.config.ts` remotePatterns si ya no se usa.
- Re-seed o update SQL de productos; no afecta stock ni pedidos.
