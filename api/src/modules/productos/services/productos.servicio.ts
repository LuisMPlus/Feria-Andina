import { pool } from '../../../config/db.js';
import type { Producto } from '../../../types.js';

export const LIMITE_MAXIMO_POR_PAGINA = 20;

interface ProductoRow {
  id: string;
  nombre: string;
  precio: string | number;
  stock: number;
  categoria: string;
}

/**
 * Representa un producto resumido devuelto por el listado paginado.
 */
export type ProductoListado = Pick<
  Producto,
  'id' | 'nombre' | 'precio' | 'stock'
> & {
  categoria: string;
};

/**
 * Consulta en PostgreSQL los productos activos de una cooperativa de forma paginada.
 * El tamaño de página por defecto y máximo permitido es 20 ítems.
 *
 * @param cooperativaId UUID de la cooperativa a filtrar.
 * @param pagina Número de página a consultar (entero mayor o igual a 1).
 * @param limite Cantidad de ítems por página (entero entre 1 y 20, default 20).
 * @returns Lista de productos con id, nombre, precio, stock y categoria.
 */
export async function listarProductosPorCooperativa(
  cooperativaId: string,
  pagina = 1,
  limite = LIMITE_MAXIMO_POR_PAGINA
): Promise<ProductoListado[]> {
  const limiteEfectivo = Math.min(
    Math.max(1, limite),
    LIMITE_MAXIMO_POR_PAGINA
  );
  const offset = (pagina - 1) * limiteEfectivo;

  const { rows } = await pool.query<ProductoRow>(
    `SELECT id, nombre, precio, stock, categoria
     FROM productos
     WHERE cooperativa_id = $1
       AND activo = TRUE
       AND fecha_eliminacion IS NULL
     ORDER BY id ASC
     LIMIT $2 OFFSET $3`,
    [cooperativaId, limiteEfectivo, offset]
  );

  return rows.map((row) => ({
    id: row.id,
    nombre: row.nombre,
    precio: Number(row.precio),
    stock: row.stock,
    categoria: row.categoria,
  }));
}
