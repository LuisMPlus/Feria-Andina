import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Producto } from '../types';
import { TarjetaProducto } from './TarjetaProducto';

const productoConStock: Producto = {
  id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
  cooperativaId: '550e8400-e29b-41d4-a716-446655440000',
  nombre: 'Quinoa Orgánica',
  precio: 1500.5,
  stock: 12,
  categoria: 'Granos',
};

describe('TarjetaProducto', () => {
  afterEach(() => {
    cleanup();
  });

  it('muestra nombre, precio en pesos y stock disponible', () => {
    render(<TarjetaProducto producto={productoConStock} />);

    expect(
      screen.getByRole('heading', { name: 'Quinoa Orgánica' })
    ).toBeDefined();
    expect(screen.getByText(/1\.500,50/)).toBeDefined();
    expect(screen.getByText('Stock: 12')).toBeDefined();
  });

  it('muestra "Sin stock" cuando el stock es 0', () => {
    render(
      <TarjetaProducto producto={{ ...productoConStock, stock: 0 }} />
    );

    expect(
      screen.getByRole('heading', { name: 'Quinoa Orgánica' })
    ).toBeDefined();
    expect(screen.getByText('Sin stock')).toBeDefined();
  });

  it('deshabilita el botón de agregar cuando el stock es 0', () => {
    render(
      <TarjetaProducto
        producto={{ ...productoConStock, stock: 0 }}
        onAgregar={() => undefined}
      />
    );

    const boton = screen.getByRole('button', { name: 'Agregar al carrito' });
    expect((boton as HTMLButtonElement).disabled).toBe(true);
  });
});
