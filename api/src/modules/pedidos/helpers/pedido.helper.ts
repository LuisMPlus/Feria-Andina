import type { Pedido } from '../../../types.js';
import { buscarItemsPorPedidoId } from '../models/itemPedido.model.js';
import {
  buscarPedidoCabeceraPorId,
  mapearPedido,
} from '../models/pedido.model.js';

export const MENSAJE_PEDIDO_NO_ENCONTRADO = 'Pedido no encontrado';
export const MENSAJE_COOP_O_PRODUCTO_NO_ENCONTRADO =
  'Cooperativa o producto no encontrado';

export class ErrorReglaNegocio extends Error {
  readonly status: number;

  constructor(mensaje: string, status = 400) {
    super(mensaje);
    this.name = 'ErrorReglaNegocio';
    this.status = status;
  }
}

export type PedidoCabecera = NonNullable<
  Awaited<ReturnType<typeof buscarPedidoCabeceraPorId>>
>;

/**
 * Verifica que la cabecera del pedido exista; si es null, lanza 404.
 */
export function asegurarCabecera(
  cabecera: PedidoCabecera | null
): PedidoCabecera {
  if (!cabecera) {
    throw new ErrorReglaNegocio(MENSAJE_PEDIDO_NO_ENCONTRADO, 404);
  }
  return cabecera;
}

/**
 * Carga los ítems de un pedido y arma la entidad completa `Pedido`.
 */
export async function armarPedidoCompleto(
  cabecera: PedidoCabecera
): Promise<Pedido> {
  const items = await buscarItemsPorPedidoId(cabecera.id);
  return mapearPedido(cabecera, items);
}
