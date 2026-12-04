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
   ```

3. Instalar dependencias del frontend (`web/`):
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
- Compilar y ejecutar en producción:
  ```bash
  npm run build
  npm start
  ```
- Correr tests:
  ```bash
  npm test
  ```
- Revisar estilo y tipos:
  ```bash
  npm run lint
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
