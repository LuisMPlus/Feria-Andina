import { describe, it, expect } from 'vitest';
import { calcularTotal } from './calcularTotal';

describe('calcularTotal', () => {
  it('devuelve 0 cuando el carrito está vacío', () => {
    expect(calcularTotal([])).toBe(0);
  });

  it('calcula el total de un producto con descuento redondeado a 2 decimales', () => {
    const items = [{ precio: 19.99, cantidad: 2, descuento: 0.15 }];

    expect(calcularTotal(items)).toBe(33.98);
  });

  it('lanza un error cuando alguna cantidad es negativa', () => {
    const items = [{ precio: 100, cantidad: -1 }];

    expect(() => calcularTotal(items)).toThrow(new Error('Cantidad inválida'));
  });
});
