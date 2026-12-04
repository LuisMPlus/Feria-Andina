# Bitácora M4 · Calidad antes del deploy

## Tests
- **Regla elegida:** Descuento mayorista en `calcularDescuento(cantidad: number)` (desde 10 unidades aplica 10 % de descuento; entre 1 y 9 unidades aplica 0 %; cantidades no enteras o <= 0 lanzan error) y creación de pedidos en `POST /pedidos` (validación de stock disponible).
- **Casos borde de la IA (✅ validados / ❌ descartados):**
  - ✅ Límites exactos: `9` unidades (`0`), `10` unidades (`0.1`) y `11` unidades (`0.1`) — *validado, prueba el borde exacto del umbral*.
  - ✅ Límite mínimo válido: `1` unidad (`0`) — *validado*.
  - ✅ Valores inválidos y no finitos: `0`, `-1`, `-10`, `9.5`, `10.2`, `NaN`, `Infinity`, `-Infinity` — *validado, deben lanzar `RangeError`*.
  - ✅ Integración `POST /pedidos` (con Supertest y base de prueba): pedido válido (`201`), pedido inválido sin ítems (`400`) y pedido que supera el stock disponible (`409` con `{ error: 'Sin stock suficiente' }`) — *validado*.
  - ❌ Precios negativos o redondeo de centavos (`10.05`) — *descartado acá, corresponde a `calcularTotal` del carrito y no a la función pura de porcentaje de descuento*.
  - ❌ Arreglo vacío `[]`, acumulación con cupones promocionales y pedidos cancelados — *descartado por pertenecer a otras capas (carrito o máquina de estados) o estar fuera del alcance MVP*.
- **Qué mostró la cobertura:** 
    - descuentos.ts: 100 % Stmts · 100 % Branch · 100 % Funcs · 100 % Lines.

    - pedido.service.ts: 91.74 % Stmts · 78.26 % Branch · 100 % Funcs · 91.74 % Lines (ramas sin cubrir en cambiarEstadoPedido cuando el pedido no existe, líneas 154–155 y 164–165).
  
    - productos.servicio.ts: 100 % Stmts · 100 % Branch · 100 % Funcs · 100 % Lines.

## Refactors

| Smell | Archivo | Commit |
| --- | --- | --- |
| Función larga | `api/src/pedidos/pedido.service.ts` | refactor: extraer prepararItemsYTotal de crearPedido en pedido.service.ts |
| Duplicación de código | `api/src/pedidos/pedido.service.ts` | refactor: extraer helpers de pedido a helper/pedido.helper.ts |
| Mezcla de convenciones en nombres (`cooperativa_id` vs `cooperativaId`) | `api/src/pedidos/pedido.model.ts` | refactor: usar cooperativaId en camelCase en producto.model y pedido.service |

## Code review (PR: https://github.com/LuisMPlus/Feria-Andina/pull/1)

| Comentario de la IA | Veredicto | Motivo |
| --- | --- | --- |
| El descuento en pedidos confía en el cliente e ignora la regla mayorista | 🟢 correcto | el backend ya define la regla mayorista pero en prepararItemsYToal toma item.descuento del request en vez de calcular en el servidor |
| inconsistencia de nombres en módulos | 🟢 correcto | Se mezclan sufijos en español e inglés |


- **Mi observación:** Desalineación con AGENTS.md, actualizar por una estructura modular con MVC interno.

## Seguridad
- **npm audit:** - **npm audit:** Se ejecutó `npm audit` en `web/` (3 vulnerabilidades: 1 moderada, 2 críticas) y en `api/` (7 vulnerabilidades: 5 moderadas, 2 críticas). Al analizar el árbol de dependencias, el 100 % proviene de `vitest` (`<=4.1.10`) y sus subdependencias de testing (`tinypool`, `@vitest/mocker`, `glob`, `minimatch`), que son exclusivamente `devDependencies` y no llegan al entorno de producción. No se ejecutó `npm audit fix --force` porque fuerza un salto mayor a `vitest@5.1.2` (*breaking change*) que puede romper la configuración actual de los tests; las dependencias productivas tienen 0 vulnerabilidades.

- **Vulnerabilidad corregida:**
    - A06:2025 (Insecure Design): crearPedido confiaba en el descuento enviado por el cliente, cambiarEstadoPedido no usaba transacción ni restauraba el stock al cancelar, y faltaba rate limiting para evitar abuso sobre el stock.

    - A01:2025 (Broken Access Control): los endpoints de pedidos y productos no tienen autenticación ni control de propiedad (IDOR/BOLA sobre GET /api/pedidos/:id y PATCH /api/pedidos/:id/estado).
- **Test que lo demuestra:** 
    - A06:2025: se movió el cálculo del descuento al servidor con calcularDescuento, se protegió cambiarEstadoPedido dentro de una transacción con FOR UPDATE restaurando el stock al cancelar, y se agregó un middleware de rate limiting por IP en /api/pedidos. Todos los tests de api/ pasaron (22/22).
    - A01:2025: en pedido.test.ts, se agregaron tests que verifican 401 sin token o con token inválido en POST /api/pedidos, GET /api/pedidos/:id y PATCH /api/pedidos/:id/estado, y 403 cuando otro comprador o una cooperativa ajena intenta consultar o modificar un pedido. Todos los tests de api/ pasaron (27/27 en 4 archivos).