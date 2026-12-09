import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from './app.js';

describe('Documentación OpenAPI con Scalar', () => {
  it('responde 200 OK con contenido HTML en GET /api/docs', async () => {
    const response = await request(app).get('/api/docs');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/text\/html/);
    expect(response.text).toContain('Feria Andina API');
  });
});
