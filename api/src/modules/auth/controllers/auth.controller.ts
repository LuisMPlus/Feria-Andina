import type { NextFunction, Request, Response } from 'express';
import {
  iniciarSesion,
  registrarUsuario,
  type LoginInput,
  type RegistroInput,
} from '../services/auth.service.js';

/**
 * Controlador para `POST /api/auth/registro`.
 */
export async function postRegistro(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultado = await registrarUsuario(req.body as RegistroInput);
    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
}

/**
 * Controlador para `POST /api/auth/login`.
 */
export async function postLogin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resultado = await iniciarSesion(req.body as LoginInput);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}
