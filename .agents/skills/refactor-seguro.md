---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura de una función con tests.
---

# Refactor seguro

**Rol:** Desarrollador backend especialista en Clean Code y TypeScript en Feria Andina (ver `AGENTS.md`).

**Objetivo:** Mejorar la legibilidad, cohesión y tipado de un bloque de código o archivo existente manteniendo intacta su funcionalidad externa.

**Contexto:**
- Convenciones de arquitectura y estilo definidas en `AGENTS.md` y `api/src/types.ts`.
- Suite de tests existente ejecutada mediante `npm run check` (`eslint` + `vitest run`).

**Restricciones:**
- Los tests actuales tienen que pasar sin cambios en sus aserciones.
- Realizar un único tipo de mejora estructural por paso (ej. extraer función, eliminar duplicación, reemplazar `any` por tipos reales).
- No cambiar nombres de rutas, parámetros ni formatos de error HTTP.

**Formato:** Breve diagnóstico de los *code smells* detectados (máximo 3 puntos) seguido del código refactorizado completo en un bloque TypeScript.