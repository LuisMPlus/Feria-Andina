import type { UsuarioAutenticado } from '../../../middlewares/auth.js';
import { ErrorReglaNegocio } from '../../pedidos/helpers/pedido.helper.js';
import {
  obtenerVentasPorMes,
  obtenerVentasPorProducto,
  type VentaPorMes,
  type VentaPorProducto,
} from '../models/ventas.model.js';

export interface PanelVentas {
  porProducto: VentaPorProducto[];
  porMes: VentaPorMes[];
}

/**
 * Obtiene el resumen de ventas por producto y por mes para la cooperativa autorizada.
 */
export async function obtenerPanelVentas(
  usuario: UsuarioAutenticado,
  cooperativaQuery?: string
): Promise<PanelVentas> {
  let cooperativaId: string | undefined;

  if (usuario.rol === 'cooperativa' && usuario.cooperativaId) {
    cooperativaId = usuario.cooperativaId;
  } else if (usuario.rol === 'admin' && cooperativaQuery) {
    cooperativaId = cooperativaQuery;
  } else if (usuario.rol === 'admin') {
    throw new ErrorReglaNegocio('cooperativaId es obligatorio', 400);
  } else {
    throw new ErrorReglaNegocio(
      'Solo una cooperativa o admin puede consultar el panel de ventas',
      403
    );
  }

  const [porProducto, porMes] = await Promise.all([
    obtenerVentasPorProducto(cooperativaId),
    obtenerVentasPorMes(cooperativaId),
  ]);

  return { porProducto, porMes };
}
