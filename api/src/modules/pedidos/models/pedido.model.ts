import type { PoolClient } from 'pg';
import { pool } from '../../../config/db.js';
import type { EstadoPedido, ItemPedido, Pedido } from '../../../types.js';

interface PedidoRow {
  id: string;
  cooperativa_id: string;
  comprador_nombre: string;
  comprador_email: string;
  estado: EstadoPedido;
  total: string | number;
  fechaCreacion: Date;
  fechaModificacion: Date;
}

export interface NuevoPedidoCabeceraDB {
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  total: number;
}

export function mapearPedido(
  row: PedidoRow,
  items: readonly ItemPedido[]
): Pedido {
  return {
    id: row.id,
    cooperativaId: row.cooperativa_id,
    compradorNombre: row.comprador_nombre,
    compradorEmail: row.comprador_email,
    estado: row.estado,
    total: Number(row.total),
    items,
    fechaCreacion: row.fechaCreacion,
    fechaModificacion: row.fechaModificacion,
  };
}

export async function ejecutarEnTransaccion<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const resultado = await fn(client);
    await client.query('COMMIT');
    return resultado;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function insertarPedidoCabecera(
  client: PoolClient,
  datos: NuevoPedidoCabeceraDB
): Promise<PedidoRow> {
  const { rows } = await client.query<PedidoRow>(
    `INSERT INTO pedidos (cooperativa_id, comprador_nombre, comprador_email, estado, total)
     VALUES ($1, $2, $3, 'pendiente', $4)
     RETURNING id, cooperativa_id, comprador_nombre, comprador_email, estado, total,
               fecha_creacion AS "fechaCreacion",
               fecha_modificacion AS "fechaModificacion"`,
    [
      datos.cooperativaId,
      datos.compradorNombre,
      datos.compradorEmail,
      datos.total,
    ]
  );
  return rows[0];
}

export async function buscarPedidoCabeceraPorId(
  id: string
): Promise<PedidoRow | null> {
  const { rows } = await pool.query<PedidoRow>(
    `SELECT id, cooperativa_id, comprador_nombre, comprador_email, estado, total,
            fecha_creacion AS "fechaCreacion",
            fecha_modificacion AS "fechaModificacion"
     FROM pedidos
     WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

export interface FiltrosListarPedidos {
  fecha?: string;
  orden?: 'estado' | 'recientes';
}

export async function listarPedidosCabeceraPorCooperativa(
  cooperativaId: string,
  filtros: FiltrosListarPedidos = {}
): Promise<PedidoRow[]> {
  const condiciones = ['cooperativa_id = $1'];
  const valores: unknown[] = [cooperativaId];

  if (filtros.fecha) {
    valores.push(filtros.fecha);
    condiciones.push(
      `(fecha_creacion AT TIME ZONE 'America/Argentina/Buenos_Aires')::date = $${valores.length}::date`
    );
  }

  const orderBy =
    filtros.orden === 'estado'
      ? `CASE estado
           WHEN 'pendiente' THEN 1
           WHEN 'preparado' THEN 2
           WHEN 'entregado' THEN 3
           ELSE 4
         END ASC,
         fecha_creacion ASC`
      : 'fecha_creacion DESC';

  const { rows } = await pool.query<PedidoRow>(
    `SELECT id, cooperativa_id, comprador_nombre, comprador_email, estado, total,
            fecha_creacion AS "fechaCreacion",
            fecha_modificacion AS "fechaModificacion"
     FROM pedidos
     WHERE ${condiciones.join(' AND ')}
     ORDER BY ${orderBy}`,
    valores
  );
  return rows;
}

export async function listarPedidosCabeceraPorComprador(
  compradorEmail: string
): Promise<PedidoRow[]> {
  const { rows } = await pool.query<PedidoRow>(
    `SELECT id, cooperativa_id, comprador_nombre, comprador_email, estado, total,
            fecha_creacion AS "fechaCreacion",
            fecha_modificacion AS "fechaModificacion"
     FROM pedidos
     WHERE comprador_email = $1
     ORDER BY fecha_creacion DESC`,
    [compradorEmail]
  );
  return rows;
}

export async function buscarPedidoCabeceraParaActualizar(
  client: PoolClient,
  id: string
): Promise<PedidoRow | null> {
  const { rows } = await client.query<PedidoRow>(
    `SELECT id, cooperativa_id, comprador_nombre, comprador_email, estado, total,
            fecha_creacion AS "fechaCreacion",
            fecha_modificacion AS "fechaModificacion"
     FROM pedidos
     WHERE id = $1
     FOR UPDATE`,
    [id]
  );
  return rows[0] ?? null;
}

export async function actualizarEstadoPedidoEnDB(
  client: PoolClient,
  id: string,
  estado: EstadoPedido
): Promise<PedidoRow | null> {
  const { rows } = await client.query<PedidoRow>(
    `UPDATE pedidos
     SET estado = $1, fecha_modificacion = NOW()
     WHERE id = $2
     RETURNING id, cooperativa_id, comprador_nombre, comprador_email, estado, total,
               fecha_creacion AS "fechaCreacion",
               fecha_modificacion AS "fechaModificacion"`,
    [estado, id]
  );
  return rows[0] ?? null;
}
