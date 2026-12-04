/** Representa un producto agregado al carrito. */
export interface ItemCarritoCalculo {
  /** Precio unitario del producto. */
  precio: number;
  /** Cantidad de unidades del producto. */
  cantidad: number;
  /** Descuento proporcional aplicado al producto (valor entre 0 y 1). */
  descuento?: number;
}

/**
 * Calcula el total de los items del carrito aplicando los descuentos (0 a 1)
 * y redondeando el resultado a 2 decimales.
 *
 * @param items Lista de productos del carrito.
 * @returns Total del carrito redondeado a 2 decimales.
 * @throws {Error} Si algún item tiene una cantidad negativa.
 */
export function calcularTotal(items: readonly ItemCarritoCalculo[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error('Cantidad inválida');
    }

    const descuento = item.descuento ?? 0;
    total += item.precio * item.cantidad * (1 - descuento);
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
