# Plan de trabajo · Feria Andina (MVP)

## Equipo y roles *(trabajo individual)*
| Persona | Rol(es) | Herramienta de IA principal |
|---|---|---|
| Luis | Tech lead, Backend, Frontend, QA, DevOps, Bitácora | Antigravity (Gemini) + GitHub Copilot |

## Backlog priorizado
| # | Historia | Estimación | Responsable | Sprint |
|---|---|---|---|---|
| RF1 | Login y registro con roles (`comprador`, `cooperativa`, `admin`) + selector de cooperativa | M | Luis | Sprint 1 |
| RF2 | ABM de productos con stock (`POST/PATCH/DELETE /api/productos` y panel cooperativa) | M | Luis | Sprint 1 |
| RF3 | Armado de carrito y confirmación de pedido (`POST /api/pedidos`, control de stock `409`) | M | Luis | Sprint 1 |
| RF4 | Gestión de estados de pedidos (`GET /api/pedidos` y `PATCH /api/pedidos/:id/estado`) | S | Luis | Sprint 2 |
| RF5 | Panel de ventas por producto y por mes (`GET /api/ventas` y tablas responsive) | M | Luis | Sprint 2 |

## Sprints
- **Sprint 1:** base del proyecto (`api/` + `web/`), RF1, RF2, RF3 y pipeline de CI en `.github/workflows/ci.yml`.
- **Sprint 2:** RF4, RF5, actualización de `docs/openapi.yaml`, `CHANGELOG.md`, pruebas de integración y documentación final.

## Acuerdos de trabajo
- Ramas por historia/funcionalidad y commits con **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `ci:`).
- Ningún cambio entra a `main` si falla `npm run check` (`eslint && tsc --noEmit && vitest run && build`) o el pipeline de CI.
- Consultas SQL exclusivamente parametrizadas (`$1, $2...`) y sin secretos ni archivos `.env` en el repositorio.

## Riesgos y cómo los manejamos
| Riesgo | Qué hacemos si pasa |
|---|---|
| Desalineación entre contrato de `api/` y tipos de `web/` | Validar contra `docs/openapi.yaml` antes de integrar cada pantalla. |
| Acceso indebido entre cooperativas (IDOR) | Validar `cooperativaId` desde el JWT en el servidor y cubrir con tests `403`/`404`. |
| Desfase en el stock bajo pedidos concurrentes | Usar transacciones PostgreSQL con bloqueo `FOR UPDATE` al crear y cancelar pedidos. |
