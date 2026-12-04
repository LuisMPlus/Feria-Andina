import type { NextFunction, Response } from 'express';
import type { RequestAutenticado } from '../../../middlewares/auth.js';
import { obtenerPanelVentas } from '../services/ventas.service.js';

/**
 * Controlador para `GET /api/ventas`.
 */
export async function getVentas(
  req: RequestAutenticado,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.usuario) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }
    const cooperativaId =
      typeof req.query.cooperativaId === 'string'
        ? req.query.cooperativaId
        : undefined;
    const panel = await obtenerPanelVentas(req.usuario, cooperativaId);
    res.status(200).json(panel);
  } catch (error) {
    next(error);
  }
}
