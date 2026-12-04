# Bitácora de decisiones · Feria Andina MVP

## 2026-12-03 · Cálculo de totales y redondeo en carrito (RF3)
- **Quién:** Luis
- **Herramienta:** Antigravity + GitHub Copilot
- **Prompt:** implementar `calcularTotal(items)` con redondeo a 2 decimales y error `"Cantidad inválida"` ante cantidades negativas.
- **Qué propuso la IA:** función pura con `Number.EPSILON` para evitar errores binarios IEEE-754 y tests en Vitest.
- **Decisión:** 🟢 aceptado (con ajuste menor en JSDoc y parámetros `readonly`).
- **Por qué:** evita el bug clásico de `1.005 * 100` y no requiere librerías externas.
- **Cómo lo verificamos:** `npm test` en `web/` (`calcularTotal.test.ts`).

## 2026-12-04 · Cálculo de descuento mayorista en servidor y anti-IDOR (RF3 / RF4)
- **Quién:** Luis
- **Herramienta:** Antigravity
- **Prompt:** revisión de code smells y OWASP Top 10:2025 sobre `api/src/modules/pedidos/`.
- **Qué propuso la IA:** mover `calcularDescuento` al servidor (ignorando `descuento` enviado por el cliente), agregar JWT `HS256` con `node:crypto`, validar pertenencia de cooperativa/comprador y usar `FOR UPDATE` al cambiar estados.
- **Decisión:** 🟢 aceptado.
- **Por qué:** evita manipulación de precios desde el cliente (A06) y acceso/modificación de pedidos ajenos (A01).
- **Cómo lo verificamos:** `npm test` en `api/` (`pedido.test.ts` con casos `401`, `403`, `409` y descuento automático desde 10 unidades).

## 2026-12-04 · Organización modular con MVC interno vs carpetas globales
- **Quién:** Luis
- **Herramienta:** Antigravity
- **Prompt:** usar `.agents/skills/nuevo-endpoint.md` para `GET /api/productos`.
- **Qué propuso la IA:** inicialmente creó `api/src/productos/` por fuera de `modules/` y mantuvo fechas en `snake_case` en interfaces `*Row`.
- **Decisión:** 🟡 ajustado.
- **Por qué:** el equipo definió arquitectura por módulos (`api/src/modules/<dominio>/`) con subcarpetas `controllers/`, `models/`, `services/`, `validators/`, `routes/`, `tests/` y `camelCase` consistente en TypeScript.
- **Cómo lo verificamos:** `npm run lint` y `npm test` en `api/`.

## 2026-12-04 · Simulación local vs flujo real de pedidos y ventas (RF2–RF5)
- **Quién:** Luis
- **Herramienta:** Antigravity
- **Prompt:** completar el MVP con ABM de productos, confirmación real de pedidos, cambio de estados y panel de ventas.
- **Qué propuso la IA:** inicialmente `CarritoPedido.tsx` solo simulaba la compra localmente; se reemplazó por `POST /api/pedidos` real + `PanelCooperativa.tsx` conectado a `POST/PATCH/DELETE /api/productos`, `GET /api/pedidos`, `PATCH /api/pedidos/:id/estado` y `GET /api/ventas`.
- **Decisión:** 🟡 ajustado (se descartó dejar la simulación offline).
- **Por qué:** el criterio de éxito exige el recorrido completo de punta a punta conectado a PostgreSQL.
- **Cómo lo verificamos:** `npm run check` en `api/` (`38` tests) y `web/` (`8` tests).
