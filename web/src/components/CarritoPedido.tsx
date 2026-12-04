import { useState } from 'react';
import { Button, Chip, Divider } from '@mui/material';
import {
  actualizarCantidad,
  quitarItem,
  vaciarCarrito,
} from '../store/carritoSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { EstadoPedido, ItemCarrito } from '../types';
import styles from './CarritoPedido.module.css';

const formateadorPesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
});

interface PedidoSimulado {
  id: string;
  items: ItemCarrito[];
  total: number;
  estado: EstadoPedido;
}

const COLOR_POR_ESTADO: Record<
  EstadoPedido,
  'warning' | 'info' | 'success' | 'error'
> = {
  pendiente: 'warning',
  preparado: 'info',
  entregado: 'success',
  cancelado: 'error',
};

/**
 * Sección para armar un pedido desde el carrito, simular la compra
 * y probar los cambios de estado del pedido.
 */
export function CarritoPedido() {
  const dispatch = useAppDispatch();
  const { items, total } = useAppSelector((state) => state.carrito);
  const [pedidoSimulado, setPedidoSimulado] =
    useState<PedidoSimulado | null>(null);

  const simularCompra = () => {
    if (items.length === 0) {
      return;
    }

    setPedidoSimulado({
      id: `SIM-${Date.now().toString().slice(-4)}`,
      items: [...items],
      total,
      estado: 'pendiente',
    });
    dispatch(vaciarCarrito());
  };

  const cambiarEstado = (nuevoEstado: EstadoPedido) => {
    setPedidoSimulado((actual) =>
      actual ? { ...actual, estado: nuevoEstado } : null
    );
  };

  return (
    <aside className={styles.panel} aria-label="Armar pedido">
      <section className={styles.tarjeta}>
        <h2 className={styles.titulo}>Tu pedido (Carrito)</h2>

        {items.length === 0 ? (
          <p className={styles.vacio}>
            Agregá productos del catálogo para armar tu pedido.
          </p>
        ) : (
          <>
            <ul className={styles.lista}>
              {items.map((item) => (
                <li key={item.productoId} className={styles.item}>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemNombre}>{item.nombre}</span>
                    <span className={styles.itemPrecio}>
                      {formateadorPesos.format(item.precio)} x {item.cantidad}
                    </span>
                  </div>
                  <div className={styles.controles}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() =>
                        dispatch(
                          actualizarCantidad({
                            productoId: item.productoId,
                            cantidad: item.cantidad - 1,
                          })
                        )
                      }
                    >
                      -
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() =>
                        dispatch(
                          actualizarCantidad({
                            productoId: item.productoId,
                            cantidad: item.cantidad + 1,
                          })
                        )
                      }
                    >
                      +
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => dispatch(quitarItem(item.productoId))}
                    >
                      Quitar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

            <div className={styles.resumen}>
              <span>Total</span>
              <span>{formateadorPesos.format(total)}</span>
            </div>

            <div className={styles.acciones}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={simularCompra}
              >
                Simular compra
              </Button>
              <Button
                variant="text"
                color="inherit"
                size="small"
                onClick={() => dispatch(vaciarCarrito())}
              >
                Vaciar carrito
              </Button>
            </div>
          </>
        )}
      </section>

      {pedidoSimulado && (
        <section className={styles.tarjeta} aria-label="Pedido simulado">
          <div className={styles.cabeceraPedido}>
            <h2 className={styles.titulo}>Pedido #{pedidoSimulado.id}</h2>
            <Chip
              label={pedidoSimulado.estado}
              color={COLOR_POR_ESTADO[pedidoSimulado.estado]}
              size="small"
            />
          </div>

          <ul className={styles.lista}>
            {pedidoSimulado.items.map((item) => (
              <li key={item.productoId} className={styles.item}>
                <span className={styles.itemNombre}>
                  {item.nombre} (x{item.cantidad})
                </span>
                <span className={styles.itemPrecio}>
                  {formateadorPesos.format(item.precio * item.cantidad)}
                </span>
              </li>
            ))}
          </ul>

          <Divider sx={{ my: 1.5 }} />

          <div className={styles.resumen}>
            <span>Total simulado</span>
            <span>{formateadorPesos.format(pedidoSimulado.total)}</span>
          </div>

          <div className={styles.acciones}>
            {pedidoSimulado.estado === 'pendiente' && (
              <Button
                size="small"
                variant="contained"
                color="info"
                onClick={() => cambiarEstado('preparado')}
              >
                Marcar preparado
              </Button>
            )}
            {pedidoSimulado.estado === 'preparado' && (
              <Button
                size="small"
                variant="contained"
                color="success"
                onClick={() => cambiarEstado('entregado')}
              >
                Marcar entregado
              </Button>
            )}
            {(pedidoSimulado.estado === 'pendiente' ||
              pedidoSimulado.estado === 'preparado') && (
              <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={() => cambiarEstado('cancelado')}
              >
                Cancelar pedido
              </Button>
            )}
            {(pedidoSimulado.estado === 'entregado' ||
              pedidoSimulado.estado === 'cancelado') && (
              <Button
                size="small"
                variant="outlined"
                onClick={() => setPedidoSimulado(null)}
              >
                Cerrar resumen
              </Button>
            )}
          </div>
        </section>
      )}
    </aside>
  );
}
