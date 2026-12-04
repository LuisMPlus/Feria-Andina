import type { PoolClient } from 'pg';
import { pool } from '../../../config/db.js';
import type { Producto } from '../../../types.js';

interface ProductoRow {
  id: string;
  cooperativa_id: string;
  nombre: string;
  descripcion: string | null;
  precio: string | number;
  stock: number;
  activo: boolean;
  fechaCreacion: Date;
  fechaModificacion: Date;
  fechaEliminacion: Date | null;
}

export interface ProductoParaPedidoRow {
  id: string;
  cooperativaId: string;
  precio: string | number;
  stock: number;
  activo: boolean;
  fechaEliminacion: Date | null;
}

function mapearProducto(row: ProductoRow): Producto {
  return {
    id: row.id,
    cooperativaId: row.cooperativa_id,
    nombre: row.nombre,
    ...(row.descripcion !== null ? { descripcion: row.descripcion } : {}),
    precio: Number(row.precio),
    stock: row.stock,
    activo: row.activo,
    fechaCreacion: row.fechaCreacion,
    fechaModificacion: row.fechaModificacion,
    ...(row.fechaEliminacion !== null
      ? { fechaEliminacion: row.fechaEliminacion }
      : {}),
  };
}

/**
 * Bloquea y obtiene los productos solicitados para validar stock y cooperativa en un pedido.
 */
export async function buscarProductosParaPedido(
  client: PoolClient,
  productoIds: readonly string[]
): Promise<ProductoParaPedidoRow[]> {
  const { rows } = await client.query<ProductoParaPedidoRow>(
    `SELECT id, cooperativa_id AS "cooperativaId", precio, stock, activo,
            fecha_eliminacion AS "fechaEliminacion"
     FROM productos
     WHERE id = ANY($1::uuid[])
     FOR UPDATE`,
    [productoIds]
  );
  return rows;
}

/**
 * Descuenta el stock de un producto dentro de la transacción de un pedido.
 */
export async function descontarStockProducto(
  client: PoolClient,
  productoId: string,
  cantidad: number
): Promise<void> {
  await client.query(
    `UPDATE productos
     SET stock = stock - $1, fecha_modificacion = NOW()
     WHERE id = $2`,
    [cantidad, productoId]
  );
}

/**
 * Restaura el stock de un producto dentro de la transacción al cancelar un pedido.
 */
export async function restaurarStockProducto(
  client: PoolClient,
  productoId: string,
  cantidad: number
): Promise<void> {
  await client.query(
    `UPDATE productos
     SET stock = stock + $1, fecha_modificacion = NOW()
     WHERE id = $2`,
    [cantidad, productoId]
  );
}

/**
 * Obtiene un producto no eliminado por su UUID.
 */
export async function buscarProductoPorId(
  id: string
): Promise<Producto | null> {
  const { rows } = await pool.query<ProductoRow>(
    `SELECT id, cooperativa_id, nombre, descripcion, precio, stock, activo,
            fecha_creacion AS "fechaCreacion",
            fecha_modificacion AS "fechaModificacion",
            fecha_eliminacion AS "fechaEliminacion"
     FROM productos
     WHERE id = $1 AND fecha_eliminacion IS NULL`,
    [id]
  );
  return rows[0] ? mapearProducto(rows[0]) : null;
}
