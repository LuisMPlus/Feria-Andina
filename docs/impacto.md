# Medición de impacto de la IA · Feria Andina

| Tarea | Estimado sin IA | Real con IA | Errores encontrados | Retrabajo | ¿Valió la pena? |
|---|---|---|---|---|---|
| Estructura inicial `api/` + `web/` y TypeScript estricto | 3 h | 40 min | Faltaba `vite-env.d.ts` y `categoria` en `schema.sql` | 1 ajuste menor | Sí |
| Endpoint `GET /api/productos` + paginación y `TarjetaProducto` | 2,5 h | 45 min | Tamaño de página fijo en 20 y faltaba `cleanup` en tests | 2 ajustes | Sí |
| Módulo `pedidos`, JWT `HS256` y corrección OWASP (A01/A06) | 4 h | 1,5 h | Confiaba inicialmente en `descuento` del body y mezcla `snake_case`/`camelCase` | 2 refactors | Sí |
| ABM de productos, `GET /api/ventas` (SQL) y `PanelCooperativa` | 4 h | 1 h | Sin errores en `check`; requirió validar bien permisos por `cooperativaId` | 0 | Sí |
| Pipeline CI (`.github/workflows/ci.yml`), `openapi.yaml` y docs | 2 h | 35 min | `README.md` inicial omitía `JWT_SECRET` y `npm run seed` | 1 ajuste | Sí |

## Conclusión
La IA redujo el tiempo total de desarrollo de **~15,5 horas estimadas a ~4,5 horas reales** (alrededor de un **70 % menos**), siendo especialmente útil en código repetitivo (modelos SQL tipados, tests con casos borde, formularios con `react-hook-form` + `zod` y documentación OpenAPI). Sin embargo, **requirió revisión humana constante** en arquitectura de carpetas, convenciones de nombres (`camelCase` vs `snake_case`) y reglas de seguridad (no confiar en precios/descuentos enviados por el cliente).
