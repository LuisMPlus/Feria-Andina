# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Antigravity - Model Hydrogen

## Cadena de prompts
### Paso 1 · Modelo de datos
- Prompt: Actuá como arquitecto backend de Feria Andina (ver `AGENTS.md` y `api/src/types.ts`). Definí el modelo de datos en TypeScript e interfaz relacional para `Cooperativa`, `Producto`, `Pedido` y `ItemPedido`. Regla de negocio: un pedido pertenece a una única cooperativa y contiene uno o más productos de esa misma cooperativa; los estados válidos del pedido son `'pendiente' | 'preparado' | 'entregado' | 'cancelado'`. Devolvé solo las interfaces TypeScript y sus relaciones en Markdown.
- Qué revisé: 
    - Que los atributos y tipos en camelCase coincidieran con las convenciones de `AGENTS.md` y `api/src/types.ts`.
- Qué corregí y por qué: 
    - Agregué timestamps para la creación y modificación de los registros para poder auditarlos en cooperativa, producto y pedido.
    - Agregué soft delete para cooperativa y producto para no romper la integridad referencial con pedidos históricos, por ejemplo al dar se baja un producto.
    

### Paso 2 · Contrato endopints 
- Prompts: Usando este modelo de datos aprobado: 
    - **Cooperativa:** id, nombre, cuit, email, telefono?, ubicacion, activa, fechaCreación, fechaModificación (tiene 1..N productos y 1..N pedidos), fechaEliminación
    - **Producto:** id, cooperativaId (pertenece a 1 cooperativa), nombre, descripcion?, precio, stock, activo, fechaCreación, fechaModificación, fechaEliminación
    - **Pedido:** id, cooperativaId (un pedido es de una sola cooperativa), compradorNombre, compradorEmail, estado ('pendiente' | 'preparado' | 'entregado' | 'cancelado'), total, items (1..N ítems de esa misma cooperativa), fechaCreación, fechaModificación
    - **ItemPedido:** id, pedidoId, productoId, cooperativaId (garantiza misma cooperativa que el pedido y el producto), cantidad, precioUnitario, descuento?

Proponé el contrato REST para pedidos: crear pedido, consultar pedido por ID y cambiar estado. Para cada endpoint indicá: método, ruta, body/params de ejemplo, respuestas exitosas y errores con formato `{ error: string }`. Restricción: solo alcance MVP (sin pagos ni envíos). Formato: tabla Markdown

- Qué revisé:
    - Cada ruta y método http que aplica
- Qué corregí y por qué:
    - Que los ids sean de tipo uuid para que se tenga mayor seguridad al ser imposibles de adivinar o repetir.


### Paso 3 · Estructura Express
- Prompts: Basándote en el contrato aprobado: 

| Acción | Método | Ruta | Body / Params de ejemplo | Respuesta exitosa | Errores (`{ error: string }`) |
| --- | --- | --- | --- | --- | --- |
| Crear pedido | `POST` | `/api/pedidos` | Body: `{ "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "compradorNombre": "Ana Pérez", "compradorEmail": "ana@ejemplo.com", "items": [{ "productoId": "7c9e6679-7425-40de-944b-e07fc1f90ae7", "cantidad": 2, "descuento": 0.1 }] }` | `201 Created`: `{ "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "compradorNombre": "Ana Pérez", "compradorEmail": "ana@ejemplo.com", "estado": "pendiente", "total": 1800, "items": [{ "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", "pedidoId": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "productoId": "7c9e6679-7425-40de-944b-e07fc1f90ae7", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "cantidad": 2, "precioUnitario": 1000, "descuento": 0.1 }], "fechaCreacion": "2026-12-04T12:00:00Z", "fechaModificacion": "2026-12-04T12:00:00Z" }` | `400 Bad Request`: `{ "error": "El pedido debe contener al menos un producto" }`, `{ "error": "Todos los productos deben pertenecer a la misma cooperativa" }`, `{ "error": "Cantidad inválida" }`, `{ "error": "UUID inválido" }` · `404 Not Found`: `{ "error": "Cooperativa o producto no encontrado" }` · `409 Conflict`: `{ "error": "Stock insuficiente para el producto" }` |
| Consultar pedido por ID | `GET` | `/api/pedidos/:id` | Params: `id = "3fa85f64-5717-4562-b3fc-2c963f66afa6"` (UUID) | `200 OK`: `{ "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "compradorNombre": "Ana Pérez", "compradorEmail": "ana@ejemplo.com", "estado": "pendiente", "total": 1800, "items": [{ "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", "pedidoId": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "productoId": "7c9e6679-7425-40de-944b-e07fc1f90ae7", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "cantidad": 2, "precioUnitario": 1000, "descuento": 0.1 }], "fechaCreacion": "2026-12-04T12:00:00Z", "fechaModificacion": "2026-12-04T12:00:00Z" }` | `400 Bad Request`: `{ "error": "ID de pedido inválido (debe ser UUID)" }` · `404 Not Found`: `{ "error": "Pedido no encontrado" }` |
| Cambiar estado | `PATCH` | `/api/pedidos/:id/estado` | Params: `id = "3fa85f64-5717-4562-b3fc-2c963f66afa6"` (UUID) Body: `{ "estado": "preparado" }` (válidos: `'pendiente' \| 'preparado' \| 'entregado' \| 'cancelado'`) | `200 OK`: `{ "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "cooperativaId": "550e8400-e29b-41d4-a716-446655440000", "compradorNombre": "Ana Pérez", "compradorEmail": "ana@ejemplo.com", "estado": "preparado", "total": 1800, "items": [...], "fechaCreacion": "2026-12-04T12:00:00Z", "fechaModificacion": "2026-12-04T12:15:00Z" }` | `400 Bad Request`: `{ "error": "ID de pedido inválido (debe ser UUID)" }`, `{ "error": "Estado de pedido inválido" }` · `404 Not Found`: `{ "error": "Pedido no encontrado" }` · `409 Conflict`: `{ "error": "Transición de estado no permitida" }` |

 y en la estructura actual de `api/src/`, definí el árbol de carpetas y responsabilidad de cada archivo para rutas, controladores, servicios y validaciones de pedidos en Express. Formato: árbol de directorios y lista breve de responsabilidades.

- Qué revisé:
    - Estructura Express propuesta.
- Qué corregí y por qué:
    - Aplicar una estructura por módulos y dentro de cada módulo el patrón MVC contemplado. Para agrupar código por funcionalidad

### Paso 4 · Validaciones y errores
- Prompts: Con este modelo, contrato y estructura aprobados: Detallá qué se valida en cada endpoint (tipos, existencia de cooperativa/productos, pertenencia del producto a la cooperativa, stock suficiente, transiciones de estado válidas) y con qué código HTTP exacto responde cada caso (`400`, `404`, `409`). Formato: lista estructurada por endpoint

- Qué revisé:
    - Las diferentes respuestas de error http de pedido.
- Qué corregí y por qué:


## Una decisión que tomó el equipo (y no la IA)
- Uso de timestamps para creación y modificación de registros
- Aplicación de soft delete
- Uso de UUIDs
- Arquitectura modular con MVC interno

## Qué skill usaría más y por qué
- nuevo-endpoint, porque durante la implementación del backend en la siguiente etapa será la tarea más repetitiva del equipo. Contar con una skill que ya fija el formato estándar de errores (`{ error: string }`), el tipado estricto en TypeScript, las validaciones en la puerta y un ejemplo *few-shot* real del proyecto evita inconsistencias de estilo entre los distintos integrantes y reduce las iteraciones de corrección con la IA.