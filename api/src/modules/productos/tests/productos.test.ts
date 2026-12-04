import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../../app.js';
import { pool } from '../../../config/db.js';
import { firmarJwt } from '../../../middlewares/auth.js';

vi.mock('../../../config/db.js', () => ({
  pool: {
    query: vi.fn(),
  },
}));

const COOP_UUID = '550e8400-e29b-41d4-a716-446655440000';
const PROD_UUID = '7c9e6679-7425-40de-944b-e07fc1f90ae7';

describe('GET /api/productos', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devuelve 200 y los productos paginados de a 20 por defecto', async () => {
    const mockQuery = vi.mocked(pool.query);
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: PROD_UUID,
          nombre: 'Quinoa Orgánica',
          precio: '1500.50',
          stock: 10,
          categoria: 'Granos',
        },
      ],
    } as never);

    const response = await request(app).get(
      `/api/productos?cooperativaId=${COOP_UUID}&pagina=2`
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      {
        id: PROD_UUID,
        nombre: 'Quinoa Orgánica',
        precio: 1500.5,
        stock: 10,
        categoria: 'Granos',
      },
    ]);
    expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [
      COOP_UUID,
      20,
      20,
    ]);
  });

  it('devuelve 200 con tamaño de página personalizado menor o igual a 20', async () => {
    const mockQuery = vi.mocked(pool.query);
    mockQuery.mockResolvedValueOnce({ rows: [] } as never);

    const response = await request(app).get(
      `/api/productos?cooperativaId=${COOP_UUID}&pagina=2&limite=5`
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
    expect(mockQuery).toHaveBeenCalledWith(expect.any(String), [
      COOP_UUID,
      5,
      5,
    ]);
  });

  it('devuelve 400 cuando cooperativaId falta o es inválido', async () => {
    const resFaltante = await request(app).get('/api/productos');
    expect(resFaltante.status).toBe(400);
    expect(resFaltante.body).toEqual({ error: 'cooperativaId inválido' });

    const resInvalido = await request(app).get(
      '/api/productos?cooperativaId=no-es-uuid'
    );
    expect(resInvalido.status).toBe(400);
    expect(resInvalido.body).toEqual({ error: 'cooperativaId inválido' });
  });

  it('devuelve 400 cuando pagina es inválida', async () => {
    const resCero = await request(app).get(
      `/api/productos?cooperativaId=${COOP_UUID}&pagina=0`
    );
    expect(resCero.status).toBe(400);
    expect(resCero.body).toEqual({ error: 'pagina inválida' });

    const resTexto = await request(app).get(
      `/api/productos?cooperativaId=${COOP_UUID}&pagina=abc`
    );
    expect(resTexto.status).toBe(400);
    expect(resTexto.body).toEqual({ error: 'pagina inválida' });
  });

  it('devuelve 400 cuando limite es menor a 1 o mayor a 20', async () => {
    const resCero = await request(app).get(
      `/api/productos?cooperativaId=${COOP_UUID}&limite=0`
    );
    expect(resCero.status).toBe(400);
    expect(resCero.body).toEqual({
      error: 'limite inválido (debe ser entre 1 y 20)',
    });

    const resMayor = await request(app).get(
      `/api/productos?cooperativaId=${COOP_UUID}&limite=21`
    );
    expect(resMayor.status).toBe(400);
    expect(resMayor.body).toEqual({
      error: 'limite inválido (debe ser entre 1 y 20)',
    });
  });
});

describe('ABM /api/productos', () => {
  const tokenComprador = firmarJwt({
    sub: 'user-1',
    email: 'ana@ejemplo.com',
    rol: 'comprador',
  });
  const tokenCoop = firmarJwt({
    sub: 'coop-1',
    email: 'coop@valleandino.org',
    rol: 'cooperativa',
    cooperativaId: COOP_UUID,
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('responde 401 al intentar crear un producto sin token', async () => {
    const res = await request(app)
      .post('/api/productos')
      .send({ nombre: 'Harina', precio: 1000, stock: 5 });
    expect(res.status).toBe(401);
  });

  it('responde 403 si un comprador intenta crear un producto', async () => {
    const res = await request(app)
      .post('/api/productos')
      .set('Authorization', `Bearer ${tokenComprador}`)
      .send({ nombre: 'Harina', precio: 1000, stock: 5 });
    expect(res.status).toBe(403);
  });

  it('crea un producto con 201 cuando está autenticada la cooperativa', async () => {
    const mockQuery = vi.mocked(pool.query);
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: PROD_UUID,
          cooperativa_id: COOP_UUID,
          nombre: 'Harina de Algarroba',
          descripcion: null,
          precio: '1800',
          stock: 15,
          activo: true,
          fechaCreacion: new Date('2026-12-04T12:00:00Z'),
          fechaModificacion: new Date('2026-12-04T12:00:00Z'),
          fechaEliminacion: null,
        },
      ],
    } as never);

    const res = await request(app)
      .post('/api/productos')
      .set('Authorization', `Bearer ${tokenCoop}`)
      .send({
        nombre: 'Harina de Algarroba',
        precio: 1800,
        stock: 15,
        categoria: 'Harinas',
      });

    expect(res.status).toBe(201);
    expect(res.body.nombre).toBe('Harina de Algarroba');
    expect(res.body.cooperativaId).toBe(COOP_UUID);
  });

  it('responde 404 al intentar actualizar un producto que no pertenece a la cooperativa', async () => {
    const mockQuery = vi.mocked(pool.query);
    mockQuery.mockResolvedValueOnce({ rows: [] } as never);

    const res = await request(app)
      .patch(`/api/productos/${PROD_UUID}`)
      .set('Authorization', `Bearer ${tokenCoop}`)
      .send({ stock: 10 });

    expect(res.status).toBe(404);
  });

  it('elimina (soft delete) un producto de la cooperativa con 204', async () => {
    const mockQuery = vi.mocked(pool.query);
    mockQuery.mockResolvedValueOnce({ rowCount: 1 } as never);

    const res = await request(app)
      .delete(`/api/productos/${PROD_UUID}`)
      .set('Authorization', `Bearer ${tokenCoop}`);

    expect(res.status).toBe(204);
  });
});
