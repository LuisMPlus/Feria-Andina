import type { Producto } from '../types';
import styles from './TarjetaProducto.module.css';

const formateadorPesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
});

/**
 * Props del componente `TarjetaProducto`.
 */
export interface TarjetaProductoProps {
  /** Producto del catálogo a mostrar. */
  producto: Producto;
}

/**
 * Muestra la información principal de un producto: nombre, precio en pesos y stock disponible.
 * Si el stock es 0, muestra «Sin stock».
 *
 * @param props Propiedades del componente.
 * @returns Elemento article con los datos del producto.
 */
export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  const sinStock = producto.stock === 0;

  return (
    <article className={styles.tarjeta}>
      <h2 className={styles.nombre}>{producto.nombre}</h2>
      <p className={styles.precio}>{formateadorPesos.format(producto.precio)}</p>
      <p className={sinStock ? styles.sinStock : styles.stock}>
        {sinStock ? 'Sin stock' : `Stock: ${producto.stock}`}
      </p>
    </article>
  );
}
