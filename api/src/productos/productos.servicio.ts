import { pool } from '../config/db.js';
import type { Producto } from '../types.js';

const LIMITE_POR_PAGINA = 20;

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
 * Consulta en PostgreSQL los productos activos de una cooperativa de forma paginada (20 por página).
 *
 * @param cooperativaId UUID de la cooperativa a filtrar.
 * @param pagina Número de página a consultar (entero mayor o igual a 1).
 * @returns Lista de productos con id, nombre, precio, stock y categoria.
 */
export async function listarProductosPorCooperativa(
  cooperativaId: string,
  pagina = 1
): Promise<ProductoListado[]> {
  const offset = (pagina - 1) * LIMITE_POR_PAGINA;

  const { rows } = await pool.query<ProductoRow>(
    `SELECT id, nombre, precio, stock, categoria
     FROM productos
     WHERE cooperativa_id = $1
       AND activo = TRUE
       AND fechaEliminacion IS NULL
     ORDER BY id ASC
     LIMIT $2 OFFSET $3`,
    [cooperativaId, LIMITE_POR_PAGINA, offset]
  );

  return rows.map((row) => ({
    id: row.id,
    nombre: row.nombre,
    precio: Number(row.precio),
    stock: row.stock,
    categoria: row.categoria,
  }));
}
