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

export interface CrearProductoDB {
  cooperativaId: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria: string;
}

export interface ActualizarProductoDB {
  nombre?: string;
  descripcion?: string;
  precio?: number;
  stock?: number;
  categoria?: string;
  activo?: boolean;
}

/**
 * Crea un nuevo producto asociado a una cooperativa.
 */
export async function crearProductoEnDB(
  datos: CrearProductoDB
): Promise<Producto> {
  const { rows } = await pool.query<ProductoRow>(
    `INSERT INTO productos (cooperativa_id, nombre, descripcion, precio, stock, categoria)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, cooperativa_id, nombre, descripcion, precio, stock, activo,
               fecha_creacion AS "fechaCreacion",
               fecha_modificacion AS "fechaModificacion",
               fecha_eliminacion AS "fechaEliminacion"`,
    [
      datos.cooperativaId,
      datos.nombre,
      datos.descripcion ?? null,
      datos.precio,
      datos.stock,
      datos.categoria,
    ]
  );
  return mapearProducto(rows[0]);
}

/**
 * Actualiza los campos permitidos de un producto perteneciente a una cooperativa.
 */
export async function actualizarProductoEnDB(
  id: string,
  cooperativaId: string,
  datos: ActualizarProductoDB
): Promise<Producto | null> {
  const { rows } = await pool.query<ProductoRow>(
    `UPDATE productos
     SET nombre = COALESCE($1, nombre),
         descripcion = COALESCE($2, descripcion),
         precio = COALESCE($3, precio),
         stock = COALESCE($4, stock),
         categoria = COALESCE($5, categoria),
         activo = COALESCE($6, activo),
         fecha_modificacion = NOW()
     WHERE id = $7
       AND cooperativa_id = $8
       AND fecha_eliminacion IS NULL
     RETURNING id, cooperativa_id, nombre, descripcion, precio, stock, activo,
               fecha_creacion AS "fechaCreacion",
               fecha_modificacion AS "fechaModificacion",
               fecha_eliminacion AS "fechaEliminacion"`,
    [
      datos.nombre ?? null,
      datos.descripcion ?? null,
      datos.precio ?? null,
      datos.stock ?? null,
      datos.categoria ?? null,
      datos.activo ?? null,
      id,
      cooperativaId,
    ]
  );
  return rows[0] ? mapearProducto(rows[0]) : null;
}

/**
 * Marca un producto como eliminado (soft delete) validando pertenencia a la cooperativa.
 */
export async function eliminarProductoEnDB(
  id: string,
  cooperativaId: string
): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE productos
     SET activo = FALSE,
         fecha_eliminacion = NOW(),
         fecha_modificacion = NOW()
     WHERE id = $1
       AND cooperativa_id = $2
       AND fecha_eliminacion IS NULL`,
    [id, cooperativaId]
  );
  return (rowCount ?? 0) > 0;
}
