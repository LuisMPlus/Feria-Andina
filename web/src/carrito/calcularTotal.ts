/** Representa un producto agregado al carrito. */
interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

/**
 * Calcula el total del carrito aplicando el descuento de cada producto y
 * redondea el resultado a dos decimales.
 *
 * @param items Productos del carrito; no se modifica la lista recibida.
 * @returns El total del carrito redondeado a dos decimales.
 * @throws {Error} Si algún producto tiene una cantidad negativa.
 */
export function calcularTotal(items: readonly ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error('Cantidad inválida');
    }

    total += item.precio * item.cantidad * (1 - (item.descuento ?? 0));
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
