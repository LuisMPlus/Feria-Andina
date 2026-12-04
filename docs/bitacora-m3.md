# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
Antigravity - model Hydrogen

## Decisiones sobre el código de la IA
### 1. Paginación flexible con tope máximo en GET /productos
- Decisión: 🟡 ajustar 
- Por qué: La IA dejo un tamaño fijo de 20 de página, sin que se pudiera páginas mas chicas (para vistas mobiles o bloques reducidos)
- Qué cambié: Agregué el query param opcional limite (default 20) validando en el controlador que sea un entero entre 1 y 20

### 2. Redux toolkit y hooks tipados
- Decisión: 🟢 aceptar
- Por qué: Redix toolkit es parte de lo que se pide en AGENTS.md y los hooks genéricos de react-redux no conoce los tipos de store 
- Qué cambié: Ningún cambio funcional

### 3. Arquitectura modular y unificación de camelCase
- Decisión: 🟡 ajustar 
- Por qué: La IA creo inicialmente api/src/productos/ por fuera de modules/ y en los modelos usó nombres en snake_case (fecha_creacion, fecha_modificacion, fecha_eliminacion) dentro de las interfaces TypeScript.
- Qué cambié: Se movió el módulo a api/src/modules/productos/ con ruta /api/productos, se unificaron las fechas en camelCase

## Prueba de los tests
Backend (api/): npm test — 3 archivos, 17 tests pasados. En productos.test.ts (Supertest) se cubren 2 casos 200 (paginación por defecto y limite variable) y 3 casos 400 (cooperativaId, pagina y limite inválidos), validando status, cuerpo { error } y parámetros SQL.
Frontend (web/): npm test — 2 archivos, 5 tests pasados. En TarjetaProducto.test.tsx (Testing Library + jsdom) se valida por rol (heading) y texto el precio en pesos, el stock disponible y el caso stock: 0 mostrando «Sin stock».

## Lo que sumaría al AGENTS.md
Definir interfaces en /interface y exportarlas a los demas bloques de código que lo necesiten.