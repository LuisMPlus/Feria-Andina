import { pool } from '../../../config/db.js';
import type { UsuarioAutenticado } from '../../../middlewares/auth.js';
import type { Producto } from '../../../types.js';
import { ErrorReglaNegocio } from '../../pedidos/helpers/pedido.helper.js';
import {
  actualizarProductoEnDB,
  crearProductoEnDB,
  eliminarProductoEnDB,
  type ActualizarProductoDB,
} from '../models/producto.model.js';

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

export interface CrearProductoInput {
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria?: string;
  cooperativaId?: string;
}

function resolverCooperativaAutorizada(
  usuario: UsuarioAutenticado,
  cooperativaBody?: string
): string {
  if (usuario.rol === 'admin') {
    if (!cooperativaBody) {
      throw new ErrorReglaNegocio('cooperativaId es obligatorio', 400);
    }
    return cooperativaBody;
  }
  if (usuario.rol === 'cooperativa' && usuario.cooperativaId) {
    return usuario.cooperativaId;
  }
  throw new ErrorReglaNegocio(
    'Solo una cooperativa o admin puede gestionar productos',
    403
  );
}

/**
 * Crea un producto en el catálogo de la cooperativa autenticada.
 */
export async function crearProducto(
  datos: CrearProductoInput,
  usuario: UsuarioAutenticado
): Promise<Producto> {
  const cooperativaId = resolverCooperativaAutorizada(
    usuario,
    datos.cooperativaId
  );

  return crearProductoEnDB({
    cooperativaId,
    nombre: datos.nombre.trim(),
    ...(datos.descripcion ? { descripcion: datos.descripcion.trim() } : {}),
    precio: datos.precio,
    stock: datos.stock,
    categoria: datos.categoria?.trim() || 'General',
  });
}

/**
 * Actualiza un producto existente verificando que pertenezca a la cooperativa del usuario.
 */
export async function actualizarProducto(
  id: string,
  datos: ActualizarProductoDB & { cooperativaId?: string },
  usuario: UsuarioAutenticado
): Promise<Producto> {
  const cooperativaId = resolverCooperativaAutorizada(
    usuario,
    datos.cooperativaId
  );

  const actualizado = await actualizarProductoEnDB(id, cooperativaId, datos);
  if (!actualizado) {
    throw new ErrorReglaNegocio('Producto no encontrado', 404);
  }
  return actualizado;
}

/**
 * Elimina (baja lógica) un producto verificando pertenencia a la cooperativa del usuario.
 */
export async function eliminarProducto(
  id: string,
  usuario: UsuarioAutenticado,
  cooperativaBody?: string
): Promise<void> {
  const cooperativaId = resolverCooperativaAutorizada(usuario, cooperativaBody);
  const eliminado = await eliminarProductoEnDB(id, cooperativaId);
  if (!eliminado) {
    throw new ErrorReglaNegocio('Producto no encontrado', 404);
  }
}
