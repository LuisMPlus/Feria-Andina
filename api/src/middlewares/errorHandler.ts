import type { NextFunction, Request, Response } from 'express';

export interface ErrorHttp extends Error {
  status?: number;
}

export function errorHandler(
  err: ErrorHttp,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const status = err.status ?? 500;
  if (status >= 500) {
    console.error(err);
  }
  const mensaje = status >= 500 ? 'Error interno del servidor' : err.message;

  res.status(status).json({ error: mensaje });
}
