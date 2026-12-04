import type { NextFunction, Request, Response } from 'express';
import {
  LIMITE_MAXIMO_POR_PAGINA,
  listarProductosPorCooperativa,
} from '../services/productos.servicio.js';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parsearEnteroPositivo(valor: unknown): number | null {
  if (typeof valor !== 'string' || valor.trim() === '') {
    return null;
  }
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < 1) {
    return null;
  }
  return numero;
}

/**
 * Controlador para `GET /productos`.
 * Valida `cooperativaId` (UUID obligatorio), `pagina` (entero >= 1 opcional, default 1)
 * y `limite` (entero entre 1 y 20 opcional, default 20) antes de invocar al servicio.
 * Responde 200 con la lista o 400 con `{ error: string }`.
 *
 * @param req Solicitud HTTP de Express.
 * @param res Respuesta HTTP de Express.
 * @param next Función para delegar errores inesperados al middleware centralizado.
 */
export async function getProductos(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const {
    cooperativaId,
    pagina: paginaRaw,
    limite: limiteRaw,
  } = req.query;

  if (typeof cooperativaId !== 'string' || !UUID_REGEX.test(cooperativaId)) {
    res.status(400).json({ error: 'cooperativaId inválido' });
    return;
  }

  let pagina = 1;
  if (paginaRaw !== undefined) {
    const paginaParseada = parsearEnteroPositivo(paginaRaw);
    if (paginaParseada === null) {
      res.status(400).json({ error: 'pagina inválida' });
      return;
    }
    pagina = paginaParseada;
  }

  let limite = LIMITE_MAXIMO_POR_PAGINA;
  if (limiteRaw !== undefined) {
    const limiteParseado = parsearEnteroPositivo(limiteRaw);
    if (limiteParseado === null || limiteParseado > LIMITE_MAXIMO_POR_PAGINA) {
      res.status(400).json({
        error: `limite inválido (debe ser entre 1 y ${LIMITE_MAXIMO_POR_PAGINA})`,
      });
      return;
    }
    limite = limiteParseado;
  }

  try {
    const productos = await listarProductosPorCooperativa(
      cooperativaId,
      pagina,
      limite
    );
    res.status(200).json(productos);
  } catch (err) {
    next(err);
  }
}
