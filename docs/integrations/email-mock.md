# Integración: email mock

## Objetivo

Confirmar pedidos por email en la demo **sin** SMTP ni proveedor real (Fase 1).
Útil para mostrar el flujo comercial y depurar checkout; no sustituye un ESP de producción.

## Datos

- Destinatario: `guestEmail` del checkout o, si hay sesión, `User.email`.
- Plantilla: `order_confirmation` (número de pedido, token de acceso, total en céntimos).
- Almacenamiento: memoria del proceso API (`MockEmailService`, máx. 100 mensajes).
- Inspección: `GET /admin/emails?limit=50` (auth admin / `DEMO_ADMIN_TOKEN`).
- Log: `console.info` con prefijo `[mock-email]`.

## Riesgos

- Se pierde al reiniciar el proceso; no hay historial persistente.
- En multi-instancia cada réplica tiene su propia bandeja.
- No cubre bounce, spam ni cumplimiento (RGPD marketing).
- Un fallo de envío mock **no** debe revertir el pedido (best-effort tras commit).

## Rollback

- Quitar la llamada en `checkout-service` y la ruta `/admin/emails`.
- Para proveedor real: acordar ESP (Ask first en `apps/api/AGENTS.md`) y sustituir el servicio manteniendo la misma interfaz de plantillas.
