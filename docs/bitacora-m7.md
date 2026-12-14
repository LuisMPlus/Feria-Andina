# Bitácora M7 · Antes y después

## Issue (https://github.com/LuisMPlus/Feria-Andina/issues/5)
- Mi borrador: Integrar documentación interactiva de OPENAPI con Scalar
- Prompt de revisión: 

    Revisá este issue como si lo tuvieras que resolver vos.
    Marcá qué falta para poder reproducirlo y qué frases son ambiguas.
    No lo reescribas: devolveme una lista de preguntas.

- Qué le sumé por la IA:
    - **Versión y lectura de la especificación:** Se verificó la versión correcta de OpenAPI en `docs/openapi.yaml` (`3.1.0`) y se definió leer el archivo YAML directamente con `node:fs` para evitar dependencias innecesarias.
    - **Disponibilidad por entorno:** Se aclaró que `GET /api/docs` queda habilitado en solo el entorno de desarrollo.
    - **Resolución de rutas en build:** Se especificó resolver la ruta hacia `docs/openapi.yaml` mediante `import.meta.url` para que funcione tanto en desarrollo (`src/`) como compilado (`dist/`).
    - **Alcance del test con Supertest:** Se especificó agregar el test en `api/src/app.test.ts` verificando `200 OK` y `Content-Type: text/html`.
    - **Lectura y manejo de errores:** Se definió leer el archivo en cada request en desarrollo y devolver un error HTTP controlado si el archivo falta o es inválido.

- Qué descarté y por qué:
    - **Exponer un endpoint extra con el archivo crudo (`GET /api/openapi.yaml` o `/api/openapi.json`) y montar con `app.use`:** Lo descarté porque el issue acota explícitamente el montaje a `app.get('/api/docs', ...)` y no hace falta sumar endpoints adicionales.

## PR (https://github.com/LuisMPlus/Feria-Andina/pull/6)
- Qué tuve que aclarar para que se entienda sin mí:
    - Aclarar que hace el script personalizado `npm run check` implementado en el proyecto.

## Mensaje a Rosa
- Borrador: 
    > Hola Rosa, te aviso que sumamos Scalar en el backend (`Get /api/docs`) con documentación del `openapi.yaml` para que el equipo de desarrollo y QA pueda visualizar con facilidad todos los endpoints del proyecto. En tu pantalla no cambia nada pero nos ayuda a tener mejor la documentación de endpoints.
- Versión final:
    > Hola Rosa: hoy sumamos una herramienta interna de documentación para el equipo de desarrollo de Feria Andina. A vos no te cambia nada en la página ni para hacer ninguna acción distinta. Lo hicimos porque nos ayuda a revisar mejor como se conectan las partes de la tienda y a probarlas de forma controlada.
- Jerga que saqué:
    -`Scalar`, `Get /api/docs`, `openapi.yaml` → heramienta interna para el equipo
    - `QA`, `endpoints` → revisar mejor como se conectan las partes de la tienda