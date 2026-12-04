import { describe, expect, it } from 'vitest';
import { calcularDescuento } from '../services/descuento.service.js';

describe('calcularDescuento', () => {
  it('aplica 0 % para el límite mínimo válido (1 unidad) y 9 unidades', () => {
    expect(calcularDescuento(1)).toBe(0);
    expect(calcularDescuento(9)).toBe(0);
  });

  it('aplica 10 % (0.1) desde 10 unidades (10 y 11)', () => {
    expect(calcularDescuento(10)).toBe(0.1);
    expect(calcularDescuento(11)).toBe(0.1);
  });

  it('lanza RangeError para cantidades <= 0, decimales o no finitas', () => {
    const invalidos = [0, -1, -10, 9.5, 10.2, Number.NaN, Infinity, -Infinity];

    for (const cantidad of invalidos) {
      expect(() => calcularDescuento(cantidad)).toThrow(RangeError);
    }
  });
});
