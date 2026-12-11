import type { NextFunction, Request, Response } from 'express';
import type { EstadoPedido } from '../../../types.js';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ESTADOS_PEDIDO_VALIDOS: readonly EstadoPedido[] = [
  'pendiente',
  'preparado',
  'entregado',
  'cancelado',
];

export type OrdenPedidos = 'estado' | 'recientes';

export const ORDENES_PEDIDO_VALIDOS: readonly OrdenPedidos[] = [
  'estado',
  'recientes',
];

const FECHA_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Valida que una cadena represente una fecha calendario real en formato `YYYY-MM-DD`.
 */
export function esFechaIsoValida(valor: string): boolean {
  if (!FECHA_ISO_REGEX.test(valor)) {
    return false;
  }
  const [anio, mes, dia] = valor.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

/**
 * Valida los query params opcionales `fecha` y `orden` para `GET /api/pedidos`.
 */
export function validarListarPedidosQuery(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const { fecha, orden } = req.query;

  if (fecha !== undefined) {
    if (typeof fecha !== 'string' || !esFechaIsoValida(fecha)) {
      res.status(400).json({ error: 'Fecha inválida (use YYYY-MM-DD)' });
      return;
    }
  }

  if (orden !== undefined) {
    if (
      typeof orden !== 'string' ||
      !ORDENES_PEDIDO_VALIDOS.includes(orden as OrdenPedidos)
    ) {
      res.status(400).json({ error: 'Parámetro orden inválido' });
      return;
    }
  }

  next();
}

function esRecord(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

/**
 * Valida que `:id` en los parámetros de ruta sea un UUID válido.
 */
export function validarIdPedidoParam(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void {
  if (!UUID_REGEX.test(req.params.id)) {
    res.status(400).json({ error: 'ID de pedido inválido (debe ser UUID)' });
    return;
  }
  next();
}

/**
 * Valida el body de `POST /api/pedidos` según el contrato y reglas de entrada.
 */
export function validarCrearPedidoBody(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!esRecord(req.body)) {
    res.status(400).json({ error: 'Cuerpo de solicitud inválido' });
    return;
  }

  const { cooperativaId, compradorNombre, compradorEmail, items } = req.body;

  if (typeof cooperativaId !== 'string' || !UUID_REGEX.test(cooperativaId)) {
    res.status(400).json({ error: 'UUID inválido' });
    return;
  }

  if (
    typeof compradorNombre !== 'string' ||
    compradorNombre.trim() === '' ||
    typeof compradorEmail !== 'string' ||
    !EMAIL_REGEX.test(compradorEmail.trim())
  ) {
    res.status(400).json({ error: 'Datos del comprador inválidos' });
    return;
  }

  if (!Array.isArray(items) || items.length === 0) {
    res
      .status(400)
      .json({ error: 'El pedido debe contener al menos un producto' });
    return;
  }

  const productosVistos = new Set<string>();

  for (const item of items) {
    if (!esRecord(item)) {
      res.status(400).json({ error: 'Formato de ítem inválido' });
      return;
    }

    const { productoId, cantidad, descuento } = item;

    if (typeof productoId !== 'string' || !UUID_REGEX.test(productoId)) {
      res.status(400).json({ error: 'UUID inválido' });
      return;
    }

    if (productosVistos.has(productoId)) {
      res.status(400).json({ error: 'Productos duplicados en el pedido' });
      return;
    }
    productosVistos.add(productoId);

    if (
      typeof cantidad !== 'number' ||
      !Number.isInteger(cantidad) ||
      cantidad <= 0
    ) {
      res.status(400).json({ error: 'Cantidad inválida' });
      return;
    }

    if (
      descuento !== undefined &&
      (typeof descuento !== 'number' ||
        !Number.isFinite(descuento) ||
        descuento < 0 ||
        descuento > 1)
    ) {
      res
        .status(400)
        .json({ error: 'Descuento inválido (debe estar entre 0 y 1)' });
      return;
    }
  }

  next();
}

/**
 * Valida el body de `PATCH /api/pedidos/:id/estado`.
 */
export function validarEstadoPedidoBody(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!esRecord(req.body)) {
    res.status(400).json({ error: 'Estado de pedido inválido' });
    return;
  }

  const { estado } = req.body;
  if (
    typeof estado !== 'string' ||
    !ESTADOS_PEDIDO_VALIDOS.includes(estado as EstadoPedido)
  ) {
    res.status(400).json({ error: 'Estado de pedido inválido' });
    return;
  }

  next();
}
