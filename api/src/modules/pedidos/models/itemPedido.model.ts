import type { PoolClient } from 'pg';
import { pool } from '../../../config/db.js';
import type { ItemPedido } from '../../../types.js';

interface ItemPedidoRow {
  id: string;
  pedido_id: string;
  producto_id: string;
  cooperativa_id: string;
  cantidad: number;
  precio_unitario: string | number;
  descuento: string | number | null;
}

export interface ItemParaInsertar {
  productoId: string;
  cantidad: number;
  precioUnitario: number;
  descuento: number | null;
}

function mapearItemPedido(row: ItemPedidoRow): ItemPedido {
  return {
    id: row.id,
    pedidoId: row.pedido_id,
    productoId: row.producto_id,
    cooperativaId: row.cooperativa_id,
    cantidad: row.cantidad,
    precioUnitario: Number(row.precio_unitario),
    ...(row.descuento !== null ? { descuento: Number(row.descuento) } : {}),
  };
}

/**
 * Inserta los ítems de un pedido dentro de una transacción.
 */
export async function insertarItemsPedido(
  client: PoolClient,
  pedidoId: string,
  cooperativaId: string,
  items: readonly ItemParaInsertar[]
): Promise<ItemPedido[]> {
  const itemsCreados: ItemPedido[] = [];

  for (const item of items) {
    const { rows } = await client.query<ItemPedidoRow>(
      `INSERT INTO items_pedido (pedido_id, producto_id, cooperativa_id, cantidad, precio_unitario, descuento)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, pedido_id, producto_id, cooperativa_id, cantidad, precio_unitario, descuento`,
      [
        pedidoId,
        item.productoId,
        cooperativaId,
        item.cantidad,
        item.precioUnitario,
        item.descuento,
      ]
    );
    itemsCreados.push(mapearItemPedido(rows[0]));
  }

  return itemsCreados;
}

/**
 * Obtiene todos los ítems asociados a un pedido.
 */
export async function buscarItemsPorPedidoId(
  pedidoId: string
): Promise<ItemPedido[]> {
  const { rows } = await pool.query<ItemPedidoRow>(
    `SELECT id, pedido_id, producto_id, cooperativa_id, cantidad, precio_unitario, descuento
     FROM items_pedido
     WHERE pedido_id = $1`,
    [pedidoId]
  );
  return rows.map(mapearItemPedido);
}
