import type { EstadoPedido, Pedido } from '../../types.js';
import { buscarCooperativaActiva } from '../cooperativas/cooperativa.model.js';
import {
  buscarProductosParaPedido,
  descontarStockProducto,
  type ProductoParaPedidoRow,
} from '../productos/producto.model.js';
import {
  buscarItemsPorPedidoId,
  insertarItemsPedido,
  type ItemParaInsertar,
} from './itemPedido.model.js';
import {
  actualizarEstadoPedidoEnDB,
  buscarPedidoCabeceraPorId,
  ejecutarEnTransaccion,
  insertarPedidoCabecera,
  mapearPedido,
} from './pedido.model.js';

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

export class ErrorReglaNegocio extends Error {
  readonly status: number;

  constructor(mensaje: string, status = 400) {
    super(mensaje);
    this.name = 'ErrorReglaNegocio';
    this.status = status;
  }
}

const TRANSICIONES_VALIDAS: Readonly<
  Record<EstadoPedido, readonly EstadoPedido[]>
> = {
  pendiente: ['preparado', 'cancelado'],
  preparado: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: [],
};

function prepararItemsYTotal(
  items: readonly CrearItemPedidoInput[],
  productos: readonly ProductoParaPedidoRow[],
  cooperativaId: string
): { itemsParaInsertar: ItemParaInsertar[]; total: number } {
  const productoPorId = new Map(productos.map((p) => [p.id, p]));
  let total = 0;
  const itemsParaInsertar: ItemParaInsertar[] = [];

  for (const item of items) {
    const producto = productoPorId.get(item.productoId);
    if (!producto || !producto.activo || producto.fechaEliminacion !== null) {
      throw new ErrorReglaNegocio('Cooperativa o producto no encontrado', 404);
    }

    if (producto.cooperativa_id !== cooperativaId) {
      throw new ErrorReglaNegocio(
        'Todos los productos deben pertenecer a la misma cooperativa',
        400
      );
    }

    if (producto.stock < item.cantidad) {
      throw new ErrorReglaNegocio('Stock insuficiente para el producto', 409);
    }

    const precioUnitario = Number(producto.precio);
    const descuento = item.descuento ?? 0;
    total += precioUnitario * item.cantidad * (1 - descuento);

    itemsParaInsertar.push({
      productoId: item.productoId,
      cantidad: item.cantidad,
      precioUnitario,
      descuento: item.descuento ?? null,
    });
  }

  return {
    itemsParaInsertar,
    total: Math.round((total + Number.EPSILON) * 100) / 100,
  };
}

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
      throw new ErrorReglaNegocio('Cooperativa o producto no encontrado', 404);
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
  const cabecera = await buscarPedidoCabeceraPorId(id);
  if (!cabecera) {
    throw new ErrorReglaNegocio('Pedido no encontrado', 404);
  }

  const items = await buscarItemsPorPedidoId(id);
  return mapearPedido(cabecera, items);
}

/**
 * Cambia el estado de un pedido verificando existencia y transiciones válidas.
 */
export async function cambiarEstadoPedido(
  id: string,
  nuevoEstado: EstadoPedido
): Promise<Pedido> {
  const cabeceraActual = await buscarPedidoCabeceraPorId(id);
  if (!cabeceraActual) {
    throw new ErrorReglaNegocio('Pedido no encontrado', 404);
  }

  const permitidos = TRANSICIONES_VALIDAS[cabeceraActual.estado];
  if (!permitidos.includes(nuevoEstado)) {
    throw new ErrorReglaNegocio('Transición de estado no permitida', 409);
  }

  const cabeceraActualizada = await actualizarEstadoPedidoEnDB(id, nuevoEstado);
  if (!cabeceraActualizada) {
    throw new ErrorReglaNegocio('Pedido no encontrado', 404);
  }

  const items = await buscarItemsPorPedidoId(id);
  return mapearPedido(cabeceraActualizada, items);
}
