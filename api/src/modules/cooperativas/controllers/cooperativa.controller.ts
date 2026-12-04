import type { NextFunction, Request, Response } from 'express';
import { listarCooperativasActivas } from '../models/cooperativa.model.js';

/**
 * Controlador para `GET /api/cooperativas`.
 */
export async function getCooperativas(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cooperativas = await listarCooperativasActivas();
    res.status(200).json(cooperativas);
  } catch (error) {
    next(error);
  }
}
