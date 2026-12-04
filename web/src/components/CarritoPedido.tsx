import { useEffect, useState } from 'react';
import { Alert, Button, Chip } from '@mui/material';
import { enviarJson, obtenerJson } from '../services/api';
import {
  actualizarCantidad,
  quitarItem,
  vaciarCarrito,
} from '../store/carritoSlice';
import { cargarCatalogo } from '../store/catalogoSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { EstadoPedido, Pedido } from '../types';
import styles from './CarritoPedido.module.css';

const formateadorPesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
});

const COLOR_POR_ESTADO: Record<
  EstadoPedido,
  'warning' | 'info' | 'success' | 'error'
> = {
  pendiente: 'warning',
  preparado: 'info',
  entregado: 'success',
  cancelado: 'error',
};

interface CrearPedidoPayload {
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  items: Array<{ productoId: string; cantidad: number }>;
}

/**
 * Sección para armar un pedido desde el carrito, confirmarlo contra la API
 * y consultar el estado de los pedidos realizados.
 */
export function CarritoPedido() {
  const dispatch = useAppDispatch();
  const { items, total } = useAppSelector((state) => state.carrito);
  const { usuario, token } = useAppSelector((state) => state.auth);
  const [misPedidos, setMisPedidos] = useState<Pedido[]>([]);
  const [errorPedido, setErrorPedido] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!token) {
      setMisPedidos([]);
      return;
    }
    void obtenerJson<Pedido[]>('/pedidos', token)
      .then((lista) => setMisPedidos(lista))
      .catch(() => undefined);
  }, [token]);

  const confirmarPedido = async () => {
    if (items.length === 0) {
      return;
    }
    if (!usuario || !token) {
      setErrorPedido('Iniciá sesión para confirmar el pedido');
      return;
    }

    const cooperativaId = items[0].cooperativaId;
    const mismaCooperativa = items.every(
      (item) => item.cooperativaId === cooperativaId
    );
    if (!mismaCooperativa) {
      setErrorPedido(
        'Todos los productos del pedido deben ser de la misma cooperativa'
      );
      return;
    }

    setErrorPedido(null);
    setEnviando(true);
    try {
      const creado = await enviarJson<CrearPedidoPayload, Pedido>(
        '/pedidos',
        'POST',
        {
          cooperativaId,
          compradorNombre: usuario.nombre,
          compradorEmail: usuario.email,
          items: items.map((item) => ({
            productoId: item.productoId,
            cantidad: item.cantidad,
          })),
        },
        token
      );
      setMisPedidos((prev) => [creado, ...prev]);
      dispatch(vaciarCarrito());
      void dispatch(cargarCatalogo({ cooperativaId }));
    } catch (err) {
      setErrorPedido(
        err instanceof Error ? err.message : 'No se pudo confirmar el pedido'
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <aside className={styles.panel} aria-label="Armar pedido">
      <section className={styles.tarjeta}>
        <h2 className={styles.titulo}>Tu pedido (Carrito)</h2>

        {errorPedido && (
          <Alert severity="error" sx={{ mb: 1.5 }}>
            {errorPedido}
          </Alert>
        )}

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
                disabled={enviando}
                onClick={() => void confirmarPedido()}
              >
                {enviando ? 'Confirmando...' : 'Confirmar pedido'}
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

      {misPedidos.length > 0 && (
        <section className={styles.tarjeta} aria-label="Mis pedidos">
          <h2 className={styles.titulo}>Mis pedidos</h2>
          <ul className={styles.lista}>
            {misPedidos.map((pedido) => (
              <li key={pedido.id} className={styles.item}>
                <div className={styles.itemInfo}>
                  <span className={styles.itemNombre}>
                    #{pedido.id.slice(0, 8)}
                  </span>
                  <span className={styles.itemPrecio}>
                    {formateadorPesos.format(pedido.total)}
                  </span>
                </div>
                <Chip
                  label={pedido.estado}
                  color={COLOR_POR_ESTADO[pedido.estado]}
                  size="small"
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
