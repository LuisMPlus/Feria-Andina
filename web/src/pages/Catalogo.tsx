import { useEffect } from 'react';
import { TarjetaProducto } from '../components/TarjetaProducto';
import { agregarItem } from '../store/carritoSlice';
import { cargarCatalogo } from '../store/catalogoSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { Producto } from '../types';
import styles from './Catalogo.module.css';

/**
 * Props de la página `Catalogo`.
 */
export interface CatalogoProps {
  /** Identificador de la cooperativa cuyos productos se listan. */
  cooperativaId?: string;
}

const COOPERATIVA_POR_DEFECTO = '550e8400-e29b-41d4-a716-446655440000';

/**
 * Página de catálogo que carga y renderiza los productos de una cooperativa
 * manejando estados de carga, error y éxito mediante Redux Toolkit.
 *
 * @param props Propiedades de la página.
 * @returns Sección del catálogo de productos.
 */
export function Catalogo({
  cooperativaId = COOPERATIVA_POR_DEFECTO,
}: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector(
    (state) => state.catalogo
  );

  useEffect(() => {
    void dispatch(cargarCatalogo({ cooperativaId }));
  }, [dispatch, cooperativaId]);

  const handleAgregar = (producto: Producto) => {
    dispatch(
      agregarItem({
        productoId: producto.id,
        cooperativaId: producto.cooperativaId ?? cooperativaId,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad: 1,
      })
    );
  };

  return (
    <section className={styles.catalogo} aria-label="Catálogo de productos">
      {estado === 'cargando' && (
        <p className={styles.estado} role="status">
          Cargando catálogo...
        </p>
      )}

      {estado === 'error' && (
        <p className={styles.error} role="alert">
          {error ?? 'No se pudo cargar el catálogo'}
        </p>
      )}

      {estado === 'exitoso' && productos.length === 0 && (
        <p className={styles.estado}>No hay productos disponibles.</p>
      )}

      {estado === 'exitoso' && productos.length > 0 && (
        <div className={styles.grilla}>
          {productos.map((producto) => (
            <TarjetaProducto
              key={producto.id}
              producto={producto}
              onAgregar={handleAgregar}
            />
          ))}
        </div>
      )}
    </section>
  );
}
