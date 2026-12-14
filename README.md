# Feria Andina

Plataforma web para la gestión de productos y pedidos de cooperativas regionales, dividida en un backend REST (`api/`) con Node.js, Express, PostgreSQL y TypeScript, y un frontend (`web/`) con React, Redux Toolkit, MUI y TypeScript.

## Requisitos previos

- **Node.js** `>= 22` y **npm**
- **PostgreSQL** (base de datos relacional utilizada por `api/`)

## Instalación y configuración de variables de entorno

1. Instalar dependencias del backend (`api/`):
   ```bash
   cd api
   npm install
   ```

2. Configurar las variables de entorno en `api/.env` tomando como base `api/.env.example`:
   ```env
   PORT=3001
   DATABASE_URL=postgresql://usuario:password@localhost:5432/feria_andina
   JWT_SECRET=tu_secreto_seguro_de_al_menos_16_caracteres
   ```

3. Inicializar el esquema de PostgreSQL y los datos de prueba (`api/`):
   ```bash
   npm run seed
   ```

4. Instalar dependencias del frontend (`web/`):
   ```bash
   cd ../web
   npm install
   ```
   *(No existe archivo `.env.example` en `web/`).*

## Comandos

### Backend (`api/`)
- Levantar en desarrollo:
  ```bash
  npm run dev
  ```
- Documentación interactiva de la API (Scalar / OpenAPI):
  - `http://localhost:3001/api/docs` (o `http://localhost:<PORT>/api/docs` si configurás otro puerto en `api/.env`)
- Compilar y ejecutar en producción:
  ```bash
  npm run build
  npm start
  ```
- Inicializar tablas y datos de prueba:
  ```bash
  npm run seed
  ```
- Correr tests:
  ```bash
  npm test
  ```
- Revisar estilo y tipos:
  ```bash
  npm run lint
  ```
- Verificación completa (`lint` + `test` + `build`):
  ```bash
  npm run check
  ```

### Frontend (`web/`)
- Levantar en desarrollo:
  ```bash
  npm run dev
  ```
- Compilar y previsualizar:
  ```bash
  npm run build
  npm run preview
  ```
- Correr tests:
  ```bash
  npm test
  ```
- Revisar estilo y tipos:
  ```bash
  npm run lint
  ```
- Verificación completa (`lint` + `test` + `build`):
  ```bash
  npm run check
  ```
