import type { NextFunction, Response } from 'express';
import type { RequestAutenticado } from '../../../middlewares/auth.js';
import type { EstadoPedido } from '../../../types.js';
import {
  cambiarEstadoPedido,
  crearPedido,
  listarPedidos,
  obtenerPedidoPorId,
  type CrearPedidoInput,
} from '../services/pedido.service.js';

/**
 * Controlador para `POST /api/pedidos`.
 */
export async function postPedido(
  req: RequestAutenticado,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = req.body as CrearPedidoInput;
    const pedido = await crearPedido({
      cooperativaId: body.cooperativaId,
      compradorNombre: body.compradorNombre.trim(),
      compradorEmail: body.compradorEmail.trim(),
      items: body.items,
    });
    res.status(201).json(pedido);
  } catch (error) {
    next(error);
  }
}

/**
 * Controlador para `GET /api/pedidos`.
 */
export async function getPedidos(
  req: RequestAutenticado,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.usuario) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }
    const fecha =
      typeof req.query.fecha === 'string' ? req.query.fecha : undefined;
    const orden =
      req.query.orden === 'estado' || req.query.orden === 'recientes'
        ? req.query.orden
        : undefined;
    const pedidos = await listarPedidos(req.usuario, {
      ...(fecha ? { fecha } : {}),
      ...(orden ? { orden } : {}),
    });
    res.status(200).json(pedidos);
  } catch (error) {
    next(error);
  }
}

/**
 * Controlador para `GET /api/pedidos/:id`.
 */
export async function getPedidoPorId(
  req: RequestAutenticado & { params: { id: string } },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.usuario) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }
    const pedido = await obtenerPedidoPorId(req.params.id, req.usuario);
    res.status(200).json(pedido);
  } catch (error) {
    next(error);
  }
}

/**
 * Controlador para `PATCH /api/pedidos/:id/estado`.
 */
export async function patchEstadoPedido(
  req: RequestAutenticado & { params: { id: string } },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.usuario) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }
    const { estado } = req.body as { estado: EstadoPedido };
    const pedido = await cambiarEstadoPedido(req.params.id, estado, req.usuario);
    res.status(200).json(pedido);
  } catch (error) {
    next(error);
  }
}
