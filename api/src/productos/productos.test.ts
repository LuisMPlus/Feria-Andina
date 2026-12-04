import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../app.js';
import { pool } from '../config/db.js';

vi.mock('../config/db.js', () => ({
  pool: {
    query: vi.fn(),
  },
}));

const COOP_UUID = '550e8400-e29b-41d4-a716-446655440000';
const PROD_UUID = '7c9e6679-7425-40de-944b-e07fc1f90ae7';

describe('GET /productos', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devuelve 200 y los productos paginados cuando los parámetros son válidos', async () => {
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
      `/productos?cooperativaId=${COOP_UUID}&pagina=2`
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

  it('devuelve 400 cuando cooperativaId falta o es inválido', async () => {
    const resFaltante = await request(app).get('/productos');
    expect(resFaltante.status).toBe(400);
    expect(resFaltante.body).toEqual({ error: 'cooperativaId inválido' });

    const resInvalido = await request(app).get(
      '/productos?cooperativaId=no-es-uuid'
    );
    expect(resInvalido.status).toBe(400);
    expect(resInvalido.body).toEqual({ error: 'cooperativaId inválido' });
  });

  it('devuelve 400 cuando pagina es inválida', async () => {
    const resCero = await request(app).get(
      `/productos?cooperativaId=${COOP_UUID}&pagina=0`
    );
    expect(resCero.status).toBe(400);
    expect(resCero.body).toEqual({ error: 'pagina inválida' });

    const resTexto = await request(app).get(
      `/productos?cooperativaId=${COOP_UUID}&pagina=abc`
    );
    expect(resTexto.status).toBe(400);
    expect(resTexto.body).toEqual({ error: 'pagina inválida' });
  });
});
