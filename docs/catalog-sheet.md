# Hoja de catálogo (CSV)

Formato de importación masiva para Fase 1A. El admin envía el CSV a
`POST /admin/catalog/import` (Bearer `DEMO_ADMIN_TOKEN` o header `x-demo-role: ADMIN`).

## Columnas

| Columna | Obligatoria | Descripción |
| --- | --- | --- |
| `sku` | sí | Identificador único del producto |
| `imageUrl` | no | URL pública de la foto del producto |
| `name` | sí | Nombre visible |
| `category` | sí | Nombre de categoría (se crea/upsert por slug) |
| `saleMode` | sí | `UNIT` o `WEIGHT` |
| `unitLabel` | sí | Etiqueta de unidad (`ud`, `kg`, …) |
| `priceCents` | sí | Precio en céntimos (enteros) |
| `stock` | sí | Stock del lote (reemplaza lotes previos del SKU) |
| `expiresAt` | no | Caducidad ISO-8601 (`2026-04-01T00:00:00.000Z`) |
| `status` | no | `DRAFT` \| `PUBLISHED` \| `OUT_OF_SEASON` \| `ARCHIVED` (default: `PUBLISHED`) |

## Comportamiento

- Filas inválidas se reportan sin abortar el resto del archivo.
- Categoría: upsert por slug derivado del nombre.
- Producto: upsert por `sku`; el slug se deriva del nombre.
- Stock: se borran lotes existentes del producto y se crea uno nuevo.
- Se crea un registro `CatalogImport` con totales y `errorReport`.

## Ejemplo

Archivo de muestra listo para importar: [`docs/samples/catalog-sample.csv`](samples/catalog-sample.csv).

```csv
sku,name,category,saleMode,unitLabel,priceCents,stock,expiresAt,status
FRUT-PERA-01,Pera Conference,Frutas,UNIT,ud,55,80,,PUBLISHED
FRUT-TOM-01,Tomate raf,Verduras,WEIGHT,kg,450,25,2026-04-01T00:00:00.000Z,PUBLISHED
```
