import { configureStore } from '@reduxjs/toolkit';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import authReducer from '../store/authSlice';
import carritoReducer from '../store/carritoSlice';
import catalogoReducer from '../store/catalogoSlice';
import type { Pedido } from '../types';
import { obtenerFechaLocalHoy, PanelCooperativa } from './PanelCooperativa';

const COOP_ID = '550e8400-e29b-41d4-a716-446655440000';

function crearStoreCooperativa() {
  return configureStore({
    reducer: {
      auth: authReducer,
      carrito: carritoReducer,
      catalogo: catalogoReducer,
    },
    preloadedState: {
      auth: {
        usuario: {
          id: 'coop-user-1',
          nombre: 'Cooperativa Valle Andino',
          email: 'coop@valleandino.org',
          rol: 'cooperativa' as const,
          cooperativaId: COOP_ID,
        },
        token: 'jwt-test',
      },
    },
  });
}

const pedidosEjemplo: Pedido[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    cooperativaId: COOP_ID,
    compradorNombre: 'Ana Pendiente',
    compradorEmail: 'ana@ejemplo.com',
    estado: 'pendiente',
    total: 1500,
    items: [],
    fechaCreacion: '2026-12-11T12:15:00Z',
    fechaModificacion: '2026-12-11T12:15:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    cooperativaId: COOP_ID,
    compradorNombre: 'Luis Preparado',
    compradorEmail: 'luis@ejemplo.com',
    estado: 'preparado',
    total: 2300,
    items: [],
    fechaCreacion: '2026-12-11T11:00:00Z',
    fechaModificacion: '2026-12-11T11:30:00Z',
  },
];

function mockFetchRespuestas(pedidos: Pedido[] = pedidosEjemplo) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/productos')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      if (url.includes('/pedidos')) {
        return new Response(JSON.stringify(pedidos), { status: 200 });
      }
      if (url.includes('/ventas')) {
        return new Response(
          JSON.stringify({ porProducto: [], porMes: [] }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ error: 'No encontrado' }), {
        status: 404,
      });
    });
}

describe('PanelCooperativa - Pedidos del día ordenados por estado', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('solicita por defecto los pedidos de hoy ordenados por estado y muestra contadores', async () => {
    const fetchSpy = mockFetchRespuestas();
    const hoy = obtenerFechaLocalHoy();

    render(
      <Provider store={crearStoreCooperativa()}>
        <PanelCooperativa />
      </Provider>
    );

    await waitFor(() => {
      const llamadasPedidos = fetchSpy.mock.calls.filter(([url]) =>
        String(url).includes('/pedidos')
      );
      expect(llamadasPedidos.length).toBeGreaterThan(0);
      expect(String(llamadasPedidos[0][0])).toContain(`fecha=${hoy}`);
      expect(String(llamadasPedidos[0][0])).toContain('orden=estado');
    });

    fireEvent.click(screen.getByRole('tab', { name: /Pedidos/i }));

    await waitFor(() => {
      expect(screen.getByText('Pendientes: 1')).toBeDefined();
      expect(screen.getByText('Preparados: 1')).toBeDefined();
    });

    const filas = screen.getAllByRole('row');
    expect(filas[0].textContent).toContain('Creación del pedido');
    expect(filas[0].textContent).toContain('Última modificación');
    expect(filas[0].textContent).not.toContain('Pedido');
    expect(filas[1].textContent).toContain('Ana Pendiente');
    expect(filas[1].textContent).not.toContain('#11111111');
    expect(filas[1].textContent).toMatch(/11\/12\/2026/);
    expect(filas[2].textContent).toContain('Luis Preparado');
  });

  it('filtra por estado cuando Ordenar por está en Por estado y oculta el selector al cambiar a Más recientes', async () => {
    mockFetchRespuestas();

    render(
      <Provider store={crearStoreCooperativa()}>
        <PanelCooperativa />
      </Provider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /Pedidos/i }));

    await waitFor(() => {
      expect(screen.getByText('Ana Pendiente')).toBeDefined();
      expect(screen.getByText('Luis Preparado')).toBeDefined();
    });

    const selectorEstado = screen.getByRole('combobox', { name: /^Estado$/i });
    fireEvent.mouseDown(selectorEstado);
    fireEvent.click(screen.getByRole('option', { name: 'Preparado' }));

    await waitFor(() => {
      expect(screen.getByText('Luis Preparado')).toBeDefined();
      expect(screen.queryByText('Ana Pendiente')).toBeNull();
    });

    fireEvent.mouseDown(screen.getByRole('combobox', { name: /Ordenar por/i }));
    fireEvent.click(screen.getByRole('option', { name: 'Más recientes' }));

    await waitFor(() => {
      expect(screen.queryByRole('combobox', { name: /^Estado$/i })).toBeNull();
    });
  });

  it('permite cambiar el ordenamiento entre Por estado y Más recientes', async () => {
    const fetchSpy = mockFetchRespuestas();

    render(
      <Provider store={crearStoreCooperativa()}>
        <PanelCooperativa />
      </Provider>
    );

    await waitFor(() => {
      expect(
        fetchSpy.mock.calls.some(([url]) => String(url).includes('/pedidos'))
      ).toBe(true);
    });

    fireEvent.click(screen.getByRole('tab', { name: /Pedidos/i }));
    fireEvent.mouseDown(screen.getByRole('combobox', { name: /Ordenar por/i }));
    fireEvent.click(screen.getByRole('option', { name: 'Más recientes' }));

    await waitFor(() => {
      const llamadasRecientes = fetchSpy.mock.calls.filter(([url]) =>
        String(url).includes('orden=recientes')
      );
      expect(llamadasRecientes.length).toBeGreaterThan(0);
    });
  });

  it('permite alternar al listado completo sin filtro de fecha', async () => {
    const fetchSpy = mockFetchRespuestas();

    render(
      <Provider store={crearStoreCooperativa()}>
        <PanelCooperativa />
      </Provider>
    );

    await waitFor(() => {
      expect(
        fetchSpy.mock.calls.some(([url]) => String(url).includes('/pedidos'))
      ).toBe(true);
    });

    fireEvent.click(screen.getByRole('tab', { name: /Pedidos/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Todos' }));

    await waitFor(() => {
      const llamadasTodos = fetchSpy.mock.calls.filter(([url]) => {
        const ruta = String(url);
        return (
          ruta.includes('/pedidos') &&
          ruta.includes('orden=estado') &&
          !ruta.includes('fecha=')
        );
      });
      expect(llamadasTodos.length).toBeGreaterThan(0);
    });
  });

  it('muestra un mensaje informativo cuando no hay pedidos en el día de hoy', async () => {
    mockFetchRespuestas([]);

    render(
      <Provider store={crearStoreCooperativa()}>
        <PanelCooperativa />
      </Provider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /Pedidos/i }));

    await waitFor(() => {
      expect(
        screen.getByText('No hay pedidos registrados en el día de hoy.')
      ).toBeDefined();
    });
  });
});
