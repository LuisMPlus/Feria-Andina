/**
 * Calcula el porcentaje de descuento mayorista según la cantidad de unidades.
 * - Desde 10 unidades: 10 % (`0.1`).
 * - Entre 1 y 9 unidades: 0 % (`0`).
 *
 * @param cantidad Cantidad entera positiva de unidades.
 * @returns Descuento proporcional (`0` o `0.1`).
 * @throws {RangeError} Si la cantidad no es un entero finito mayor a 0.
 */
export function calcularDescuento(cantidad: number): number {
  if (!Number.isFinite(cantidad) || !Number.isInteger(cantidad) || cantidad <= 0) {
    throw new RangeError('La cantidad debe ser un entero mayor a 0');
  }

  return cantidad >= 10 ? 0.1 : 0;
}
