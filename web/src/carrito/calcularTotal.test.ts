import { describe, expect, it } from 'vitest';
import { calcularTotal } from './calcularTotal';

describe('calcularTotal', () => {
  it('devuelve 0 para un carrito vacío', () => {
    expect(calcularTotal([])).toBe(0);
  });

  it('aplica el descuento y redondea el total a dos decimales', () => {
    expect(calcularTotal([{ precio: 19.99, cantidad: 3, descuento: 0.1 }])).toBe(
      53.97,
    );
  });

  it('lanza un error si alguna cantidad es negativa', () => {
    expect(() => calcularTotal([{ precio: 10, cantidad: -1 }])).toThrowError(
      new Error('Cantidad inválida'),
    );
  });
});
