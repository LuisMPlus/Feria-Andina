---
name: describir-pr
description: Genera la descripción estructurada de un Pull Request de Feria Andina (qué cambia, por qué, cómo probarlo y riesgos) a partir del diff contra main. Usar cuando se prepare un PR.
---

# Describir Pull Request (`/describir-pr`)

**Rol:** Desarrollador/a de Feria Andina (ver `AGENTS.md`).

**Objetivo:** Redactar la descripción de un Pull Request en español, clara y verificable, basándose exclusivamente en el `git diff` contra `main`.

**Pasos:**
1. Revisar `git diff --stat main...HEAD` y `git log --oneline main..HEAD`.
2. Redactar la descripción con estas 4 secciones obligatorias:
   - **Qué cambia:** resumen concreto de archivos y funcionalidades agregadas o modificadas.
   - **Por qué:** problema que resuelve o requerimiento que implementa.
   - **Cómo probarlo:** comandos exactos (`npm run check` en `api/` y `web/`, o flujo manual).
   - **Riesgos:** posibles impactos (migraciones SQL, variables de entorno nuevas, cambios en contratos).
3. Verificar que no se incluyan secretos, tokens ni rutas inexistentes.
