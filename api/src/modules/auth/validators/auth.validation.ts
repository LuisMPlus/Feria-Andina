import type { NextFunction, Request, Response } from 'express';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function esRecord(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

/**
 * Valida los datos de entrada para `POST /api/auth/registro`.
 */
export function validarRegistroBody(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!esRecord(req.body)) {
    res.status(400).json({ error: 'Datos de registro inválidos' });
    return;
  }

  const { nombre, email, password } = req.body;
  if (typeof nombre !== 'string' || nombre.trim().length < 2) {
    res.status(400).json({ error: 'El nombre debe tener al menos 2 caracteres' });
    return;
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    res.status(400).json({ error: 'Email inválido' });
    return;
  }
  if (typeof password !== 'string' || password.length < 6) {
    res
      .status(400)
      .json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    return;
  }

  next();
}

/**
 * Valida los datos de entrada para `POST /api/auth/login`.
 */
export function validarLoginBody(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!esRecord(req.body)) {
    res.status(400).json({ error: 'Credenciales inválidas' });
    return;
  }

  const { email, password } = req.body;
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    res.status(400).json({ error: 'Email inválido' });
    return;
  }
  if (typeof password !== 'string' || password.length === 0) {
    res.status(400).json({ error: 'La contraseña es obligatoria' });
    return;
  }

  next();
}
