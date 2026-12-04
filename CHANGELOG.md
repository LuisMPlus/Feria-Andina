# Changelog

Todos los cambios notables de **Feria Andina** se documentan en este archivo.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [1.2.0] - 2026-12-04

### Added
- **RF1 / Cooperativas:** endpoint `GET /api/cooperativas` y selector de cooperativa en `Catalogo.tsx`.
- **RF2 / ABM de Productos:** endpoints `POST /api/productos`, `PATCH /api/productos/:id` y `DELETE /api/productos/:id` protegidos por JWT y pertenencia de cooperativa, más gestión en `PanelCooperativa.tsx`.
- **RF3 / RF4 / Pedidos reales:** endpoint `GET /api/pedidos` filtrado por rol, confirmación real de pedidos desde `CarritoPedido.tsx` con actualización automática de stock y cambio de estado desde `PanelCooperativa.tsx`.
- **RF5 / Panel de Ventas:** módulo `api/src/modules/ventas` (`GET /api/ventas`) con consultas SQL agrupadas por producto y por mes, visualizado en `PanelCooperativa.tsx` con diseño responsive para móvil.

## [1.1.0] - 2026-12-04

### Added
- Backend (`api/`):
  - Endpoint `GET /api/productos` paginado (máximo 20 ítems por página) con validación de `cooperativaId` UUID, `pagina` y `limite`.
  - Módulo `pedidos` (`POST /api/pedidos`, `GET /api/pedidos/:id`, `PATCH /api/pedidos/:id/estado`) con transacciones PostgreSQL (`FOR UPDATE`), cálculo de descuento mayorista en el servidor (`calcularDescuento`) y restauración de stock al cancelar.
  - Autenticación JWT (`HS256` con `node:crypto`) y endpoints `POST /api/auth/registro` y `POST /api/auth/login`.
  - Script `npm run seed` (`schema.sql` + `seed.sql`) con cooperativas, productos y usuarios de prueba por rol.
  - Especificación OpenAPI en `docs/openapi.yaml` y pipeline de CI en `.github/workflows/ci.yml`.
- Frontend (`web/`):
  - Catálogo de productos con Redux Toolkit (`catalogoSlice`, `hooks.ts`), `TarjetaProducto` (incluyendo estado «Sin stock») y CSS Modules.
  - Carrito de pedido (`CarritoPedido`) con cálculo de total (`calcularTotal`) y simulación de compra con cambio de estado.
  - Panel de Login y Registro (`AuthPanel`) validado con `react-hook-form` y `zod`.

### Security
- Control de acceso por roles (`comprador`, `cooperativa`, `admin`) y validación anti-IDOR en `GET /api/pedidos/:id` y `PATCH /api/pedidos/:id/estado` (OWASP A01:2025).
- Cálculo de descuentos en servidor, transacciones atómicas y *rate limiting* por IP en `/api/pedidos` y `/api/auth` (OWASP A06:2025).

## [1.0.0] - 2026-12-03

### Added
- Estructura inicial del repositorio (`api/`, `web/`, `AGENTS.md`, `.github/copilot-instructions.md` y `.gitignore`).
