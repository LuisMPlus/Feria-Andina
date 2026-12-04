# Diseño de la API de Pedidos · Feria Andina

## 1. Modelo de datos
- **Cooperativa:** id, nombre, cuit, email, telefono?, ubicacion, activa, fechaCreación, fechaModificación (tiene 1..N productos y 1..N pedidos), fechaEliminación
- **Producto:** id, cooperativaId (pertenece a 1 cooperativa), nombre, descripcion?, precio, stock, activo, fechaCreación, fechaModificación, fechaEliminación
- **Pedido:** id, cooperativaId (un pedido es de una sola cooperativa), compradorNombre, compradorEmail, estado ('pendiente' | 'preparado' | 'entregado' | 'cancelado'), total, items (1..N ítems de esa misma cooperativa), fechaCreación, fechaModificación
- **ItemPedido:** id, pedidoId, productoId, cooperativaId (garantiza misma cooperativa que el pedido y el producto), cantidad, precioUnitario, descuento?

## 2· Contrato de endopints 
| Acción | Método | Ruta | Body / Params de ejemplo | Respuesta exitosa | Errores (`{ error: string }`) |
| --- | --- | --- | --- | --- | --- |
| Crear pedido | `POST` | `/api/pedidos` | Body: `{ "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "compradorNombre": "Ana Pérez", "compradorEmail": "ana@ejemplo.com", "items": [{ "productoId": "7c9e6679-7425-40de-944b-e07fc1f90ae7", "cantidad": 2, "descuento": 0.1 }] }` | `201 Created`: `{ "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "compradorNombre": "Ana Pérez", "compradorEmail": "ana@ejemplo.com", "estado": "pendiente", "total": 1800, "items": [{ "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", "pedidoId": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "productoId": "7c9e6679-7425-40de-944b-e07fc1f90ae7", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "cantidad": 2, "precioUnitario": 1000, "descuento": 0.1 }], "fechaCreacion": "2026-12-04T12:00:00Z", "fechaModificacion": "2026-12-04T12:00:00Z" }` | `400 Bad Request`: `{ "error": "El pedido debe contener al menos un producto" }`, `{ "error": "Todos los productos deben pertenecer a la misma cooperativa" }`, `{ "error": "Cantidad inválida" }`, `{ "error": "UUID inválido" }` · `404 Not Found`: `{ "error": "Cooperativa o producto no encontrado" }` · `409 Conflict`: `{ "error": "Stock insuficiente para el producto" }` |
| Consultar pedido por ID | `GET` | `/api/pedidos/:id` | Params: `id = "3fa85f64-5717-4562-b3fc-2c963f66afa6"` (UUID) | `200 OK`: `{ "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "compradorNombre": "Ana Pérez", "compradorEmail": "ana@ejemplo.com", "estado": "pendiente", "total": 1800, "items": [{ "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", "pedidoId": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "productoId": "7c9e6679-7425-40de-944b-e07fc1f90ae7", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "cantidad": 2, "precioUnitario": 1000, "descuento": 0.1 }], "fechaCreacion": "2026-12-04T12:00:00Z", "fechaModificacion": "2026-12-04T12:00:00Z" }` | `400 Bad Request`: `{ "error": "ID de pedido inválido (debe ser UUID)" }` · `404 Not Found`: `{ "error": "Pedido no encontrado" }` |
| Cambiar estado | `PATCH` | `/api/pedidos/:id/estado` | Params: `id = "3fa85f64-5717-4562-b3fc-2c963f66afa6"` (UUID) Body: `{ "estado": "preparado" }` (válidos: `'pendiente' \| 'preparado' \| 'entregado' \| 'cancelado'`) | `200 OK`: `{ "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "compradorNombre": "Ana Pérez", "compradorEmail": "ana@ejemplo.com", "estado": "preparado", "total": 1800, "items": [...], "fechaCreacion": "2026-12-04T12:00:00Z", "fechaModificacion": "2026-12-04T12:15:00Z" }` | `400 Bad Request`: `{ "error": "ID de pedido inválido (debe ser UUID)" }`, `{ "error": "Estado de pedido inválido" }` · `404 Not Found`: `{ "error": "Pedido no encontrado" }` · `409 Conflict`: `{ "error": "Transición de estado no permitida" }` |


## 3· Estructura Express
api/src/
├── index.ts                              # Arranque del servidor HTTP (existente)
├── app.ts                                # Montaje de Express, módulos (/api/pedidos) y errorHandler
├── types.ts                              # Interfaces globales o compartidas (Cooperativa, Producto, Pedido, ItemPedido)
├── config/
│   └── db.ts                             # Pool de conexión PostgreSQL (existente)
├── db/
│   └── schema.sql                        # Esquema relacional en PostgreSQL (existente)
├── middlewares/
│   └── errorHandler.ts                   # Captura centralizada de errores en formato { error: string } (existente)
└── modules/
    └── pedidos/                          # Módulo de dominio: Pedidos (patrón MVC)
        ├── pedido.routes.ts              # Definición de endpoints (/api/pedidos)
        ├── pedido.validation.ts          # Middleware de validación de UUID, body y estados
        ├── pedido.controller.ts          # Controlador (C): maneja req/res y códigos HTTP
        ├── pedido.service.ts             # Lógica de negocio (misma cooperativa, total, transiciones)
        └── pedido.model.ts               # Modelo (M): consultas SQL y transacciones en PostgreSQL


## 4· Validaciones y errores
### 1. `POST /api/pedidos` (Crear pedido)

- **`400 Bad Request`** *(validación de formato, tipos y reglas de entrada)*:
  - `cooperativaId` faltante o con formato distinto a UUID → `{ "error": "UUID inválido" }`
  - `compradorNombre` o `compradorEmail` faltantes, vacíos o con formato de email inválido → `{ "error": "Datos del comprador inválidos" }`
  - `items` no es un arreglo o está vacío (`length === 0`) → `{ "error": "El pedido debe contener al menos un producto" }`
  - Algún `item.productoId` no es UUID válido o hay `productoId` duplicados en `items` → `{ "error": "UUID inválido" }` / `{ "error": "Productos duplicados en el pedido" }`
  - Algún `item.cantidad` no es entero o es `<= 0` → `{ "error": "Cantidad inválida" }`
  - Algún `item.descuento` (si viene definido) no es número finito o está fuera de `[0, 1]` → `{ "error": "Descuento inválido (debe estar entre 0 y 1)" }`
  - Algún producto no pertenece a la `cooperativaId` indicada (`producto.cooperativaId !== body.cooperativaId`) → `{ "error": "Todos los productos deben pertenecer a la misma cooperativa" }`
- **`404 Not Found`** *(existencia en base de datos)*:
  - No existe la cooperativa o está inactiva (`activa = false`) → `{ "error": "Cooperativa o producto no encontrado" }`
  - Alguno de los `productoId` no existe o está inactivo (`activo = false`) → `{ "error": "Cooperativa o producto no encontrado" }`
- **`409 Conflict`** *(estado actual de recursos)*:
  - Alguno de los productos tiene `stock < item.cantidad` → `{ "error": "Stock insuficiente para el producto" }`

---

### 2. `GET /api/pedidos/:id` (Consultar pedido por ID)

- **`400 Bad Request`** *(validación de parámetro de ruta)*:
  - El parámetro `:id` no tiene formato UUID válido → `{ "error": "ID de pedido inválido (debe ser UUID)" }`
- **`404 Not Found`** *(existencia en base de datos)*:
  - No existe ningún pedido registrado con ese `id` → `{ "error": "Pedido no encontrado" }`

---

### 3. `PATCH /api/pedidos/:id/estado` (Cambiar estado)

- **`400 Bad Request`** *(validación de parámetro y body)*:
  - El parámetro `:id` no tiene formato UUID válido → `{ "error": "ID de pedido inválido (debe ser UUID)" }`
  - `estado` faltante, no es string o no pertenece a `'pendiente' | 'preparado' | 'entregado' | 'cancelado'` → `{ "error": "Estado de pedido inválido" }`
- **`404 Not Found`** *(existencia en base de datos)*:
  - No existe ningún pedido con ese `id` → `{ "error": "Pedido no encontrado" }`
- **`409 Conflict`** *(regla de transición de estados)*:
  - El cambio solicitado no es una transición válida desde el estado actual → `{ "error": "Transición de estado no permitida" }`
  - **Transiciones válidas definidas:**
    - `pendiente` → `preparado` | `cancelado`
    - `preparado` → `entregado` | `cancelado`
    - `entregado` → *(estado final, sin transiciones permitidas)*
    - `cancelado` → *(estado final, sin transiciones permitidas)*