import { pool } from '../../../config/db.js';

export interface VentaPorProducto {
  productoId: string;
  nombre: string;
  unidadesVendidas: number;
  totalVendido: number;
}

export interface VentaPorMes {
  mes: string;
  cantidadPedidos: number;
  totalVendido: number;
}

interface VentaPorProductoRow {
  productoId: string;
  nombre: string;
  unidadesVendidas: number;
  totalVendido: string | number;
}

interface VentaPorMesRow {
  mes: string;
  cantidadPedidos: number;
  totalVendido: string | number;
}

/**
 * Consulta las ventas agregadas por producto para una cooperativa (excluye pedidos cancelados).
 */
export async function obtenerVentasPorProducto(
  cooperativaId: string
): Promise<VentaPorProducto[]> {
  const { rows } = await pool.query<VentaPorProductoRow>(
    `SELECT pr.id AS "productoId",
            pr.nombre,
            COALESCE(SUM(ip.cantidad), 0)::int AS "unidadesVendidas",
            COALESCE(
              ROUND(SUM(ip.cantidad * ip.precio_unitario * (1 - COALESCE(ip.descuento, 0))), 2),
              0
            ) AS "totalVendido"
     FROM items_pedido ip
     INNER JOIN pedidos p ON p.id = ip.pedido_id
     INNER JOIN productos pr ON pr.id = ip.producto_id
     WHERE p.cooperativa_id = $1
       AND p.estado <> 'cancelado'
     GROUP BY pr.id, pr.nombre
     ORDER BY "totalVendido" DESC, pr.nombre ASC`,
    [cooperativaId]
  );

  return rows.map((row) => ({
    productoId: row.productoId,
    nombre: row.nombre,
    unidadesVendidas: Number(row.unidadesVendidas),
    totalVendido: Number(row.totalVendido),
  }));
}

/**
 * Consulta las ventas agregadas por mes (`YYYY-MM`) para una cooperativa (excluye pedidos cancelados).
 */
export async function obtenerVentasPorMes(
  cooperativaId: string
): Promise<VentaPorMes[]> {
  const { rows } = await pool.query<VentaPorMesRow>(
    `SELECT TO_CHAR(p.fecha_creacion, 'YYYY-MM') AS mes,
            COUNT(*)::int AS "cantidadPedidos",
            COALESCE(ROUND(SUM(p.total), 2), 0) AS "totalVendido"
     FROM pedidos p
     WHERE p.cooperativa_id = $1
       AND p.estado <> 'cancelado'
     GROUP BY TO_CHAR(p.fecha_creacion, 'YYYY-MM')
     ORDER BY mes DESC`,
    [cooperativaId]
  );

  return rows.map((row) => ({
    mes: row.mes,
    cantidadPedidos: Number(row.cantidadPedidos),
    totalVendido: Number(row.totalVendido),
  }));
}
