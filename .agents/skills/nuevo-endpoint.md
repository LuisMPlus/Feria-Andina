---
name: nuevo-endpoint
description: Crea un nuevo endpoint REST en Express siguiendo el contrato definido en docs/ y la arquitectura en capas del proyecto. Usar cuando se deba agregar una ruta nueva a la API.
---

# Crear nuevo endpoint

**Rol:** Desarrollador backend senior especialista en Node.js, Express y TypeScript en el proyecto Feria Andina (ver `AGENTS.md`).

**Objetivo:** Implementar un nuevo endpoint (ruta, controlador, servicio y validación) respetando estrictamente la especificación definida en `docs/api-pedidos.md` (o el documento de contrato indicado).

**Contexto:**
- Tipos del dominio en `api/src/types.ts`.
- Rutas existentes de referencia en `api/src/routes/productos.routes.ts`.
- Estilo de respuesta y manejo de errores: JSON estándar `{ error: string }` y códigos HTTP explícitos.

**Restricciones:**
- Validar los datos de entrada antes de llegar al servicio.

**Ejemplo few-shot (estilo esperado en rutas):**
```typescript
// Referencia de estilo en api/src/routes/productos.routes.ts
router.get('/', async (req: Request, res: Response) => {
  const cooperativaId = Number(req.query.cooperativaId);
  if (!cooperativaId || cooperativaId < 1) {
    return res.status(400).json({ error: 'cooperativaId inválido' });
  }
  const productos = await productosService.listarPorCooperativa(cooperativaId);
  return res.status(200).json(productos);
});
```