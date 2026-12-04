import type { NextFunction, Request, Response } from 'express';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function esRecord(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

/**
 * Valida que `:id` de producto sea un UUID válido.
 */
export function validarIdProductoParam(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void {
  if (!UUID_REGEX.test(req.params.id)) {
    res.status(400).json({ error: 'ID de producto inválido (debe ser UUID)' });
    return;
  }
  next();
}

/**
 * Valida el body de `POST /api/productos`.
 */
export function validarCrearProductoBody(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!esRecord(req.body)) {
    res.status(400).json({ error: 'Datos de producto inválidos' });
    return;
  }

  const { nombre, precio, stock } = req.body;
  if (typeof nombre !== 'string' || nombre.trim().length < 2) {
    res.status(400).json({ error: 'El nombre del producto es obligatorio' });
    return;
  }
  if (typeof precio !== 'number' || !Number.isFinite(precio) || precio < 0) {
    res.status(400).json({ error: 'Precio inválido' });
    return;
  }
  if (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0) {
    res.status(400).json({ error: 'Stock inválido' });
    return;
  }

  next();
}

/**
 * Valida el body de `PATCH /api/productos/:id`.
 */
export function validarActualizarProductoBody(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!esRecord(req.body)) {
    res.status(400).json({ error: 'Datos de actualización inválidos' });
    return;
  }

  const { nombre, precio, stock } = req.body;
  if (
    nombre !== undefined &&
    (typeof nombre !== 'string' || nombre.trim().length < 2)
  ) {
    res.status(400).json({ error: 'Nombre de producto inválido' });
    return;
  }
  if (
    precio !== undefined &&
    (typeof precio !== 'number' || !Number.isFinite(precio) || precio < 0)
  ) {
    res.status(400).json({ error: 'Precio inválido' });
    return;
  }
  if (
    stock !== undefined &&
    (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0)
  ) {
    res.status(400).json({ error: 'Stock inválido' });
    return;
  }

  next();
}
