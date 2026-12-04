import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../../app.js';
import * as usuarioModel from '../models/usuario.model.js';

vi.mock('../models/usuario.model.js', () => ({
  buscarUsuarioPorEmail: vi.fn(),
  crearUsuarioEnDB: vi.fn(),
}));

let server: Server;
let baseUrl: string;

describe('API /api/auth', () => {
  beforeAll(() => {
    server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterAll(() => {
    server.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('registra un usuario y devuelve 201 con token JWT', async () => {
    vi.mocked(usuarioModel.buscarUsuarioPorEmail).mockResolvedValueOnce(null);
    vi.mocked(usuarioModel.crearUsuarioEnDB).mockResolvedValueOnce({
      id: 'user-1',
      nombre: 'Ana Pérez',
      email: 'ana@ejemplo.com',
      passwordHash: 'salt:hash',
      rol: 'comprador',
      cooperativaId: null,
      fechaCreacion: new Date(),
    });

    const res = await fetch(`${baseUrl}/api/auth/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Ana Pérez',
        email: 'ana@ejemplo.com',
        password: 'secreto123',
      }),
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as { token: string; usuario: { email: string } };
    expect(body.token.split('.')).toHaveLength(3);
    expect(body.usuario.email).toBe('ana@ejemplo.com');
  });

  it('devuelve 409 si el email ya está registrado', async () => {
    vi.mocked(usuarioModel.buscarUsuarioPorEmail).mockResolvedValueOnce({
      id: 'user-1',
      nombre: 'Ana Pérez',
      email: 'ana@ejemplo.com',
      passwordHash: 'salt:hash',
      rol: 'comprador',
      cooperativaId: null,
      fechaCreacion: new Date(),
    });

    const res = await fetch(`${baseUrl}/api/auth/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Ana Pérez',
        email: 'ana@ejemplo.com',
        password: 'secreto123',
      }),
    });

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: 'El email ya está registrado' });
  });

  it('devuelve 401 en login con credenciales inválidas', async () => {
    vi.mocked(usuarioModel.buscarUsuarioPorEmail).mockResolvedValueOnce(null);

    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'ana@ejemplo.com',
        password: 'incorrecta',
      }),
    });

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'Credenciales inválidas' });
  });
});
