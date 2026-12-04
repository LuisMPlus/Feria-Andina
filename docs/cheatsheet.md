# Cheatsheet · Feria Andina

## 1. Skills / Prompts más usados (`.agents/skills/`)
- `nuevo-endpoint.md`: crear rutas, controladores, servicios y validaciones en `api/src/modules/`.
- `refactor-seguro.md`: extraer helpers y limpiar *code smells* manteniendo tests en verde.
- `debug-error.md`: diagnosticar errores de PostgreSQL (`42P01`), CORS/proxy o tests de Vitest.
- `describir-pr.md`: generar la descripción estructurada de PRs (qué, por qué, cómo probarlo, riesgos).
- Prompt de revisión OWASP Top 10: auditar control de acceso (A01), diseño seguro (A06) e inyección SQL (A05).

## 2. Comandos del proyecto (`npm`)
- **En `api/`:** `npm run dev` · `npm run seed` · `npm run lint` · `npm test` · `npm run build` · `npm run check`
- **En `web/`:** `npm run dev` · `npm run lint` · `npm test` · `npm run build` · `npm run check`

## 3. Reglas clave de `AGENTS.md`
- **TypeScript estricto:** prohibido usar `any`.
- **Dominio en español:** `cooperativa`, `producto`, `pedido`, `ventas`.
- **Arquitectura modular con MVC interno** en `api/src/modules/<dominio>/`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `ci:`).
- **Seguridad:** no leer ni modificar `.env`, no agregar dependencias nuevas sin avisar y usar solo SQL parametrizado (`$1, $2...`).

## 4. Errores típicos de la IA en este proyecto y cómo detectarlos
- **Confiar en datos del cliente** (ej. tomar `descuento` del request en vez de calcularlo en el servidor): detectar con code review de seguridad y tests unitarios.
- **Olvidar `afterEach(cleanup)` en Vitest + Testing Library**: falla en el segundo `render()` por elementos duplicados en el DOM.
- **Filtrar `snake_case` de PostgreSQL en interfaces TypeScript**: usar siempre alias `AS "camelCase"` en las queries SQL.
- **Omitir pasos en `README.md`** (`JWT_SECRET`, `npm run seed`): se detecta siguiendo el `README` en una copia limpia.

## 5. Cuándo NO conviene usar la IA
- Para editar archivos `.env` o manipular secretos/credenciales reales.
- Para aprobar o mergear PRs a `main` sin ejecutar `npm run check` ni revisar el diff.
- Para decidir cambios de alcance del producto sin validar con las necesidades reales del negocio.
