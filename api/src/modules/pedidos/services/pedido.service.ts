import type { UsuarioAutenticado } from '../../../middlewares/auth.js';
import type { EstadoPedido, Pedido } from '../../../types.js';
import { buscarCooperativaActiva } from '../../cooperativas/models/cooperativa.model.js';
import {
  buscarProductosParaPedido,
  descontarStockProducto,
  restaurarStockProducto,
} from '../../productos/models/producto.model.js';
import {
  armarPedidoCompleto,
  asegurarCabecera,
  ErrorReglaNegocio,
  MENSAJE_COOP_O_PRODUCTO_NO_ENCONTRADO,
} from '../helpers/pedido.helper.js';
import {
  buscarItemsPorPedidoId,
  insertarItemsPedido,
} from '../models/itemPedido.model.js';
import {
  actualizarEstadoPedidoEnDB,
  buscarPedidoCabeceraParaActualizar,
  buscarPedidoCabeceraPorId,
  ejecutarEnTransaccion,
  insertarPedidoCabecera,
  listarPedidosCabeceraPorComprador,
  listarPedidosCabeceraPorCooperativa,
  mapearPedido,
  type FiltrosListarPedidos,
} from '../models/pedido.model.js';
import { prepararItemsYTotal } from '../validators/pedido.reglas.js';

export { ErrorReglaNegocio, type FiltrosListarPedidos };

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

const TRANSICIONES_VALIDAS: Readonly<
  Record<EstadoPedido, readonly EstadoPedido[]>
> = {
  pendiente: ['preparado', 'cancelado'],
  preparado: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: [],
};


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
      throw new ErrorReglaNegocio(MENSAJE_COOP_O_PRODUCTO_NO_ENCONTRADO, 404);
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

const PRIORIDAD_ESTADO: Readonly<Record<EstadoPedido, number>> = {
  pendiente: 1,
  preparado: 2,
  entregado: 3,
  cancelado: 4,
};

/**
 * Lista los pedidos visibles para el usuario autenticado (por cooperativa o comprador).
 */
export async function listarPedidos(
  usuario: UsuarioAutenticado,
  filtros: FiltrosListarPedidos = {}
): Promise<Pedido[]> {
  if (usuario.rol === 'cooperativa' && usuario.cooperativaId) {
    const cabeceras = await listarPedidosCabeceraPorCooperativa(
      usuario.cooperativaId,
      filtros
    );
    const cabecerasOrdenadas =
      filtros.orden === 'estado'
        ? [...cabeceras].sort(
            (a, b) =>
              PRIORIDAD_ESTADO[a.estado] - PRIORIDAD_ESTADO[b.estado] ||
              a.fechaCreacion.getTime() - b.fechaCreacion.getTime()
          )
        : cabeceras;

    return Promise.all(cabecerasOrdenadas.map(armarPedidoCompleto));
  }

  const cabeceras = await listarPedidosCabeceraPorComprador(usuario.email);
  return Promise.all(cabeceras.map(armarPedidoCompleto));
}

/**
 * Obtiene un pedido por su UUID validando que el usuario autenticado tenga permiso.
 */
export async function obtenerPedidoPorId(
  id: string,
  usuario: UsuarioAutenticado
): Promise<Pedido> {
  const cabecera = asegurarCabecera(await buscarPedidoCabeceraPorId(id));

  const esAdmin = usuario.rol === 'admin';
  const esCooperativaDuena =
    usuario.rol === 'cooperativa' &&
    usuario.cooperativaId === cabecera.cooperativa_id;
  const esCompradorDueno =
    usuario.rol === 'comprador' && usuario.email === cabecera.comprador_email;

  if (!esAdmin && !esCooperativaDuena && !esCompradorDueno) {
    throw new ErrorReglaNegocio(
      'No tenés permiso para acceder a este pedido',
      403
    );
  }

  return armarPedidoCompleto(cabecera);
}

/**
 * Cambia el estado de un pedido dentro de una transacción con bloqueo FOR UPDATE,
 * validando autorización de cooperativa/admin, y restaura el stock si pasa a `'cancelado'`.
 */
export async function cambiarEstadoPedido(
  id: string,
  nuevoEstado: EstadoPedido,
  usuario: UsuarioAutenticado
): Promise<Pedido> {
  return ejecutarEnTransaccion(async (client) => {
    const cabeceraActual = asegurarCabecera(
      await buscarPedidoCabeceraParaActualizar(client, id)
    );

    const esAdmin = usuario.rol === 'admin';
    const esCooperativaDuena =
      usuario.rol === 'cooperativa' &&
      usuario.cooperativaId === cabeceraActual.cooperativa_id;

    if (!esAdmin && !esCooperativaDuena) {
      throw new ErrorReglaNegocio(
        'No tenés permiso para modificar este pedido',
        403
      );
    }

    const permitidos = TRANSICIONES_VALIDAS[cabeceraActual.estado];
    if (!permitidos.includes(nuevoEstado)) {
      throw new ErrorReglaNegocio('Transición de estado no permitida', 409);
    }

    const cabeceraActualizada = asegurarCabecera(
      await actualizarEstadoPedidoEnDB(client, id, nuevoEstado)
    );

    const items = await buscarItemsPorPedidoId(id);

    if (nuevoEstado === 'cancelado') {
      for (const item of items) {
        await restaurarStockProducto(client, item.productoId, item.cantidad);
      }
    }

    return mapearPedido(cabeceraActualizada, items);
  });
}
