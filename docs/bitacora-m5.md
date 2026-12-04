# Bitácora M5 · Feria Andina se verifica sola

## README
- **Qué falló al seguirlo en limpio:** faltaba documentar la variable obligatoria `JWT_SECRET` en `api/.env` y el comando `npm run seed` necesario para crear las tablas de PostgreSQL (`schema.sql`) antes de levantar el backend y ver productos en el frontend.
- **Qué corregí:** actualicé `README.md` sumando `JWT_SECRET` en la sección de variables de entorno, el paso de `npm run seed` en la instalación y los comandos `npm run check` en `api/` y `web/`.

## OpenAPI
- **Diferencias que encontró la comparación:** al comparar `docs/openapi.yaml` con las rutas reales de `api/src/app.ts`, las rutas montadas llevan el prefijo `/api` (`/api/productos`, `/api/pedidos`, `/api/auth`), los endpoints de pedidos devuelven también `401`, `403` y `429` (por JWT, control de propiedad y *rate limiting*), y el registro/login de usuarios se agregó bajo `/api/auth/registro` y `/api/auth/login`. Todo quedó alineado en `docs/openapi.yaml`.

## PR y versión
- **PR:** https://github.com/LuisMPlus/Feria-Andina/pull/3
- **Versión nueva y por qué (SemVer):** `1.1.0` — corresponde a un incremento **MINOR** porque agrega nuevas funcionalidades retrocompatibles (catálogo `/api/productos`, módulo de pedidos, autenticación JWT, carrito y formularios en `web/`) sin romper contratos existentes de la `1.0.0`.

## Pipeline
- **Corrida en rojo:** https://github.com/LuisMPlus/Feria-Andina/actions/runs/47442600571/job/145423909440?pr=3 · qué test rompí: en `api/src/modules/pedidos/tests/descuentos.test.ts` cambié `expect(calcularDescuento(10)).toBe(0.1)` por `0.2`.
- **Corrida en verde:** https://github.com/LuisMPlus/Feria-Andina/actions/runs/47442807204/job/145424624158?pr=3

## Automatizaciones
| Tarea | Script o IA | Por qué |
|---|---|---|
| Verificación integral (`npm run check`) | Script de npm | Es una secuencia determinística (`lint && test && build`) que debe correr igual en local y en CI. |
| Inicialización y carga de DB (`npm run seed`) | Script de npm | Ejecuta `schema.sql` y `seed.sql` de forma idempotente sin pasos manuales ni riesgo de olvidos. |
| Descripción de PR (`/describir-pr`) | Comando de IA | Requiere leer el diff completo y resumir contexto, motivación, pruebas y riesgos en lenguaje natural. |

- **Lo que decidí no automatizar:** el merge automático a `main` y la modificación de archivos `.env`, porque requieren revisión humana y control explícito de credenciales y secretos.
