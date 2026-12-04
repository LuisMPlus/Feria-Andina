import type { EstadoPedido, Pedido } from '../../../types.js';
import { buscarCooperativaActiva } from '../../cooperativas/models/cooperativa.model.js';
import {
  buscarProductosParaPedido,
  descontarStockProducto,
} from '../../productos/models/producto.model.js';
import {
  armarPedidoCompleto,
  asegurarCabecera,
  ErrorReglaNegocio,
  MENSAJE_COOP_O_PRODUCTO_NO_ENCONTRADO,
} from '../helpers/pedido.helper.js';
import { insertarItemsPedido } from '../models/itemPedido.model.js';
import {
  actualizarEstadoPedidoEnDB,
  buscarPedidoCabeceraPorId,
  ejecutarEnTransaccion,
  insertarPedidoCabecera,
  mapearPedido,
} from '../models/pedido.model.js';
import { prepararItemsYTotal } from '../validators/pedido.reglas.js';

export { ErrorReglaNegocio };

export interface CrearItemPedidoInput {
  productoId: string;
  cantidad: number;
  descuento?: number;
}

export interface CrearPedidoInput {
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  items: readonly CrearItemPedidoInput[];
}

const TRANSICIONES_VALIDAS: Readonly<
  Record<EstadoPedido, readonly EstadoPedido[]>
> = {
  pendiente: ['preparado', 'cancelado'],
  preparado: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: [],
};

/**
 * Crea un nuevo pedido validando existencia de cooperativa y productos activos,
 * pertenencia a la misma cooperativa, stock disponible y cálculo del total.
 */
export async function crearPedido(datos: CrearPedidoInput): Promise<Pedido> {
  return ejecutarEnTransaccion(async (client) => {
    const cooperativa = await buscarCooperativaActiva(
      client,
      datos.cooperativaId
    );
    if (!cooperativa || !cooperativa.activa) {
      throw new ErrorReglaNegocio(MENSAJE_COOP_O_PRODUCTO_NO_ENCONTRADO, 404);
    }

    const productoIds = datos.items.map((item) => item.productoId);
    const productos = await buscarProductosParaPedido(client, productoIds);

    const { itemsParaInsertar, total } = prepararItemsYTotal(
      datos.items,
      productos,
      datos.cooperativaId
    );

    const cabecera = await insertarPedidoCabecera(client, {
      cooperativaId: datos.cooperativaId,
      compradorNombre: datos.compradorNombre,
      compradorEmail: datos.compradorEmail,
      total,
    });

    const items = await insertarItemsPedido(
      client,
      cabecera.id,
      datos.cooperativaId,
      itemsParaInsertar
    );

    for (const item of itemsParaInsertar) {
      await descontarStockProducto(client, item.productoId, item.cantidad);
    }

    return mapearPedido(cabecera, items);
  });
}

/**
 * Obtiene un pedido por su UUID o lanza 404 si no existe.
 */
export async function obtenerPedidoPorId(id: string): Promise<Pedido> {
  const cabecera = asegurarCabecera(await buscarPedidoCabeceraPorId(id));
  return armarPedidoCompleto(cabecera);
}

/**
 * Cambia el estado de un pedido verificando existencia y transiciones válidas.
 */
export async function cambiarEstadoPedido(
  id: string,
  nuevoEstado: EstadoPedido
): Promise<Pedido> {
  const cabeceraActual = asegurarCabecera(await buscarPedidoCabeceraPorId(id));

  const permitidos = TRANSICIONES_VALIDAS[cabeceraActual.estado];
  if (!permitidos.includes(nuevoEstado)) {
    throw new ErrorReglaNegocio('Transición de estado no permitida', 409);
  }

  const cabeceraActualizada = asegurarCabecera(
    await actualizarEstadoPedidoEnDB(id, nuevoEstado)
  );
  return armarPedidoCompleto(cabeceraActualizada);
}
