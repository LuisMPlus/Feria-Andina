import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../../app.js';
import { firmarJwt } from '../../../middlewares/auth.js';
import * as ventasModel from '../models/ventas.model.js';

vi.mock('../models/ventas.model.js', () => ({
  obtenerVentasPorProducto: vi.fn(),
  obtenerVentasPorMes: vi.fn(),
}));

const COOP_ID = '550e8400-e29b-41d4-a716-446655440000';

describe('GET /api/ventas', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('responde 401 si no hay token JWT', async () => {
    const res = await request(app).get('/api/ventas');
    expect(res.status).toBe(401);
  });

  it('responde 403 si el usuario tiene rol comprador', async () => {
    const tokenComprador = firmarJwt({
      sub: 'user-1',
      email: 'ana@ejemplo.com',
      rol: 'comprador',
    });

    const res = await request(app)
      .get('/api/ventas')
      .set('Authorization', `Bearer ${tokenComprador}`);

    expect(res.status).toBe(403);
  });

  it('devuelve 200 con ventas por producto y por mes para la cooperativa', async () => {
    const tokenCoop = firmarJwt({
      sub: 'coop-1',
      email: 'coop@valleandino.org',
      rol: 'cooperativa',
      cooperativaId: COOP_ID,
    });

    vi.mocked(ventasModel.obtenerVentasPorProducto).mockResolvedValueOnce([
      {
        productoId: 'prod-1',
        nombre: 'Quinoa Orgánica',
        unidadesVendidas: 10,
        totalVendido: 13504.5,
      },
    ]);
    vi.mocked(ventasModel.obtenerVentasPorMes).mockResolvedValueOnce([
      {
        mes: '2026-12',
        cantidadPedidos: 2,
        totalVendido: 13504.5,
      },
    ]);

    const res = await request(app)
      .get('/api/ventas')
      .set('Authorization', `Bearer ${tokenCoop}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      porProducto: [
        {
          productoId: 'prod-1',
          nombre: 'Quinoa Orgánica',
          unidadesVendidas: 10,
          totalVendido: 13504.5,
        },
      ],
      porMes: [
        {
          mes: '2026-12',
          cantidadPedidos: 2,
          totalVendido: 13504.5,
        },
      ],
    });
    expect(ventasModel.obtenerVentasPorProducto).toHaveBeenCalledWith(COOP_ID);
    expect(ventasModel.obtenerVentasPorMes).toHaveBeenCalledWith(COOP_ID);
  });
});
