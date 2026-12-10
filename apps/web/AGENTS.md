# AGENTS.md — Web / Frontend

## Rol

Storefront + admin UI. Presentación, UX y llamada a API.
Sin reglas de inventario/precios duplicadas: mostrar lo que devuelve el backend.

## Estructura

- `app/(shop)/…` — catálogo, producto, cesta, checkout
- `app/(admin)/…` — productos, import sheet, pedidos (solo ADMIN)
- `components/` — UI reutilizable; `features/` por flujo
- `lib/api` — cliente HTTP tipado contra `packages/shared`

## UX de frutería (configurable)

- Mostrar modo de venta y unidad claramente (€/kg vs €/ud).
- Selectores de cantidad con min/step; en peso, indicar “precio estimado”.
- Caducidad: no alarmismo en storefront salvo badge admin/lote si se decide exponer “consumo preferente”.
- Estados `out_of_season` / sin stock: CTA claros, sin checkout posible.
- Guest checkout visible; registro opcional.

## UI rules

- Server Components por defecto; Client solo por interactividad.
- Accesibilidad: formularios etiquetados, foco, contraste.
- Design system propio (CSS variables); evitar look genérico IA.
- Admin: tablas densas útiles; import con preview + errores por fila.
- No cards decorativas; cards solo si contienen interacción real.

## Estado

- Cesta: sincronizar con API; optimistic UI solo si hay rollback claro.
- Auth: sesión vía flujo acordado (Auth.js o cookies httpOnly del API).

## Testing

- Component tests en selectores `UNIT`/`WEIGHT`.
- E2E: browse → add → checkout simulado → confirmación.

## Boundaries frontend

**Ask first:** librerías UI grandes, estado global nuevo.

**Never:** recalcular totales de forma que puedan divergir del API; exponer tools de admin a rutas públicas; llamar a Gemini/OpenAI desde el browser (El Frutero vía `POST /chat` en API).
