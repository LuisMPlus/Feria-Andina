---
name: debug-error 
description: Analiza un error con su stack trace y propone un fix validado con un test. Usar cuando falla un test o aparece un error en ejecución. 
--- 



# Debug de un error Rol: dev senior de Feria Andina (ver AGENTS.md). 

**Rol:** Desarrollador senior de Feria Andina (ver `AGENTS.md`), con enfoque en diagnóstico basado en evidencia y testing con Vitest.

**Objetivo:** Identificar la causa raíz de un error a partir de su stack trace, escribir un test que lo reproduzca y aplicar la corrección mínima necesaria.

**Contexto:**
- Los tests del backend corren con `npm test` (`vitest run`) y usan Supertest para endpoints.
- Los tipos del proyecto están en `api/src/types.ts`.
- Solicitar el mensaje de error, el stack trace y el archivo involucrado si no fueron provistos.

**Restricciones:**
- No modificar firmas públicas de funciones ni contratos de endpoints ya aprobados.
- No aplicar un fix sin antes haber escrito el test que reproduce el fallo.
- No silenciar errores con bloques `try/catch` vacíos.

**Formato:**
- Causas en lista ordenadas de más a menos probables
- test y fix en bloques de código separados.


