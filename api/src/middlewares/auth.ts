import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export type RolUsuario = 'comprador' | 'cooperativa' | 'admin';

export interface UsuarioAutenticado {
  sub: string;
  email: string;
  rol: RolUsuario;
  cooperativaId?: string;
}

export interface RequestAutenticado extends Request {
  usuario?: UsuarioAutenticado;
}

interface JwtPayload extends UsuarioAutenticado {
  iat: number;
  exp: number;
}

function obtenerSecretoJwt(): string {
  const secreto = process.env.JWT_SECRET;
  if (secreto && secreto.length >= 16) {
    return secreto;
  }
  if (process.env.NODE_ENV === 'test') {
    return 'secreto-pruebas-feria-andina-jwt';
  }
  throw new Error('JWT_SECRET no configurado en variables de entorno');
}

function aBase64Url(datos: Buffer | string): string {
  return Buffer.from(datos)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function desdeBase64Url(texto: string): Buffer {
  const base64 = texto.replace(/-/g, '+').replace(/_/g, '/');
  const padding = (4 - (base64.length % 4)) % 4;
  return Buffer.from(base64 + '='.repeat(padding), 'base64');
}

/**
 * Firma un token JWT HS256 para el usuario autenticado.
 */
export function firmarJwt(
  usuario: UsuarioAutenticado,
  duracionSegundos = 3600
): string {
  const ahora = Math.floor(Date.now() / 1000);
  const header = aBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = aBase64Url(
    JSON.stringify({
      ...usuario,
      iat: ahora,
      exp: ahora + duracionSegundos,
    })
  );
  const contenido = `${header}.${payload}`;
  const firma = aBase64Url(
    createHmac('sha256', obtenerSecretoJwt()).update(contenido).digest()
  );

  return `${contenido}.${firma}`;
}

/**
 * Verifica firma HS256 y expiración de un JWT, devolviendo su payload o `null`.
 */
export function verificarJwt(token: string): JwtPayload | null {
  const partes = token.split('.');
  if (partes.length !== 3) {
    return null;
  }

  const [header, payload, firmaRecibida] = partes;
  const contenido = `${header}.${payload}`;
  const firmaEsperada = aBase64Url(
    createHmac('sha256', obtenerSecretoJwt()).update(contenido).digest()
  );

  const bufRecibida = Buffer.from(firmaRecibida);
  const bufEsperada = Buffer.from(firmaEsperada);
  if (
    bufRecibida.length !== bufEsperada.length ||
    !timingSafeEqual(bufRecibida, bufEsperada)
  ) {
    return null;
  }

  try {
    const decodificado = JSON.parse(
      desdeBase64Url(payload).toString('utf8')
    ) as Partial<JwtPayload>;

    if (
      typeof decodificado.sub !== 'string' ||
      typeof decodificado.email !== 'string' ||
      typeof decodificado.rol !== 'string' ||
      typeof decodificado.exp !== 'number'
    ) {
      return null;
    }

    const ahora = Math.floor(Date.now() / 1000);
    if (decodificado.exp <= ahora) {
      return null;
    }

    return decodificado as JwtPayload;
  } catch {
    return null;
  }
}

/**
 * Middleware Express que exige `Authorization: Bearer <token>` válido.
 */
export function autenticarJwt(
  req: RequestAutenticado,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verificarJwt(token);
  if (!payload) {
    res.status(401).json({ error: 'Token inválido o expirado' });
    return;
  }

  req.usuario = {
    sub: payload.sub,
    email: payload.email,
    rol: payload.rol,
    ...(payload.cooperativaId ? { cooperativaId: payload.cooperativaId } : {}),
  };

  next();
}
