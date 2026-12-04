import type { NextFunction, Request, Response } from 'express';

interface RegistroRateLimit {
  conteo: number;
  reinicioEn: number;
}

export interface OpcionesRateLimit {
  ventanaMs: number;
  maximo: number;
}

/**
 * Middleware de rate limiting por IP en memoria para mitigar abuso en endpoints críticos.
 */
export function crearRateLimiter(opciones: OpcionesRateLimit) {
  const registros = new Map<string, RegistroRateLimit>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ahora = Date.now();
    const clave = req.ip ?? 'desconocida';
    const actual = registros.get(clave);

    if (!actual || ahora >= actual.reinicioEn) {
      registros.set(clave, {
        conteo: 1,
        reinicioEn: ahora + opciones.ventanaMs,
      });
      next();
      return;
    }

    if (actual.conteo >= opciones.maximo) {
      res.status(429).json({
        error: 'Demasiadas solicitudes, intentá nuevamente más tarde',
      });
      return;
    }

    actual.conteo += 1;
    next();
  };
}
