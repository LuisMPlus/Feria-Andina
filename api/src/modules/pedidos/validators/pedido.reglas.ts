import type { ProductoParaPedidoRow } from '../../productos/models/producto.model.js';
import {
  ErrorReglaNegocio,
  MENSAJE_COOP_O_PRODUCTO_NO_ENCONTRADO,
} from '../helpers/pedido.helper.js';
import type { ItemParaInsertar } from '../models/itemPedido.model.js';
import { calcularDescuento } from '../services/descuento.service.js';
import type { CrearItemPedidoInput } from '../services/pedido.service.js';

/**
 * Valida que los productos existan, estén activos, pertenezcan a la misma cooperativa
 * y tengan stock suficiente; además calcula el descuento mayorista y el total
 * del pedido redondeado a 2 decimales.
 */
export function prepararItemsYTotal(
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
      throw new ErrorReglaNegocio(MENSAJE_COOP_O_PRODUCTO_NO_ENCONTRADO, 404);
    }

    if (producto.cooperativaId !== cooperativaId) {
      throw new ErrorReglaNegocio(
        'Todos los productos deben pertenecer a la misma cooperativa',
        400
      );
    }

    if (producto.stock < item.cantidad) {
      throw new ErrorReglaNegocio('Stock insuficiente para el producto', 409);
    }

    const precioUnitario = Number(producto.precio);
    const descuento = calcularDescuento(item.cantidad);
    total += precioUnitario * item.cantidad * (1 - descuento);

    itemsParaInsertar.push({
      productoId: item.productoId,
      cantidad: item.cantidad,
      precioUnitario,
      descuento: descuento > 0 ? descuento : null,
    });
  }

  return {
    itemsParaInsertar,
    total: Math.round((total + Number.EPSILON) * 100) / 100,
  };
}
