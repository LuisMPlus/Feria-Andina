import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { PoolClient } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../../app.js';
import { firmarJwt } from '../../../middlewares/auth.js';
import type { EstadoPedido, ItemPedido } from '../../../types.js';
import * as cooperativaModel from '../../cooperativas/models/cooperativa.model.js';
import * as productoModel from '../../productos/models/producto.model.js';
import * as itemPedidoModel from '../models/itemPedido.model.js';
import * as pedidoModel from '../models/pedido.model.js';

vi.mock('../../cooperativas/models/cooperativa.model.js', () => ({
  buscarCooperativaActiva: vi.fn(),
}));

vi.mock('../../productos/models/producto.model.js', () => ({
  buscarProductosParaPedido: vi.fn(),
  descontarStockProducto: vi.fn(),
  restaurarStockProducto: vi.fn(),
}));

vi.mock('../models/itemPedido.model.js', () => ({
  insertarItemsPedido: vi.fn(),
  buscarItemsPorPedidoId: vi.fn(),
}));

vi.mock('../models/pedido.model.js', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../models/pedido.model.js')>();
  return {
    ...actual,
    ejecutarEnTransaccion: vi.fn(),
    insertarPedidoCabecera: vi.fn(),
    buscarPedidoCabeceraPorId: vi.fn(),
    buscarPedidoCabeceraParaActualizar: vi.fn(),
    actualizarEstadoPedidoEnDB: vi.fn(),
    listarPedidosCabeceraPorCooperativa: vi.fn(),
    listarPedidosCabeceraPorComprador: vi.fn(),
  };
});

const COOP_ID = '550e8400-e29b-41d4-a716-446655440000';
const OTRA_COOP_ID = '660e8400-e29b-41d4-a716-446655440001';
const PROD_ID = '7c9e6679-7425-40de-944b-e07fc1f90ae7';
const PEDIDO_ID = '3fa85f64-5717-4562-b3fc-2c963f66afa6';
const ITEM_ID = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';

let server: Server;
let baseUrl: string;
let tokenComprador: string;
let tokenOtroComprador: string;
let tokenCooperativa: string;
let tokenOtraCooperativa: string;

const itemEjemplo: ItemPedido = {
  id: ITEM_ID,
  pedidoId: PEDIDO_ID,
  productoId: PROD_ID,
  cooperativaId: COOP_ID,
  cantidad: 2,
  precioUnitario: 1000,
  descuento: 0.1,
};

const cabeceraEjemplo = {
  id: PEDIDO_ID,
  cooperativa_id: COOP_ID,
  comprador_nombre: 'Ana Pérez',
  comprador_email: 'ana@ejemplo.com',
  estado: 'pendiente' as EstadoPedido,
  total: 1800,
  fechaCreacion: new Date('2026-12-04T12:00:00Z'),
  fechaModificacion: new Date('2026-12-04T12:00:00Z'),
};

describe('API /api/pedidos', () => {
  beforeAll(() => {
    server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
    tokenComprador = firmarJwt({
      sub: 'user-1',
      email: 'ana@ejemplo.com',
      rol: 'comprador',
    });
    tokenOtroComprador = firmarJwt({
      sub: 'user-2',
      email: 'otro@ejemplo.com',
      rol: 'comprador',
    });
    tokenCooperativa = firmarJwt({
      sub: 'coop-user-1',
      email: 'coop@ejemplo.com',
      rol: 'cooperativa',
      cooperativaId: COOP_ID,
    });
    tokenOtraCooperativa = firmarJwt({
      sub: 'coop-user-2',
      email: 'otra-coop@ejemplo.com',
      rol: 'cooperativa',
      cooperativaId: OTRA_COOP_ID,
    });
  });

  afterAll(() => {
    server.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(pedidoModel.ejecutarEnTransaccion).mockImplementation(
      async (fn) => fn({} as PoolClient)
    );
  });

  describe('POST /api/pedidos', () => {
    it('responde 401 si no se envía token JWT', async () => {
      const res = await fetch(`${baseUrl}/api/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      expect(res.status).toBe(401);
    });

    it('crea un pedido válido y responde 201', async () => {
      vi.mocked(cooperativaModel.buscarCooperativaActiva).mockResolvedValueOnce({
        id: COOP_ID,
        activa: true,
      });
      vi.mocked(productoModel.buscarProductosParaPedido).mockResolvedValueOnce([
        {
          id: PROD_ID,
          cooperativaId: COOP_ID,
          precio: '1000',
          stock: 5,
          activo: true,
          fechaEliminacion: null,
        },
      ]);
      vi.mocked(pedidoModel.insertarPedidoCabecera).mockResolvedValueOnce(
        cabeceraEjemplo
      );
      vi.mocked(itemPedidoModel.insertarItemsPedido).mockResolvedValueOnce([
        itemEjemplo,
      ]);
      vi.mocked(productoModel.descontarStockProducto).mockResolvedValue();

      const res = await fetch(`${baseUrl}/api/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenComprador}`,
        },
        body: JSON.stringify({
          cooperativaId: COOP_ID,
          compradorNombre: 'Ana Pérez',
          compradorEmail: 'ana@ejemplo.com',
          items: [{ productoId: PROD_ID, cantidad: 2, descuento: 0.9 }],
        }),
      });

      expect(res.status).toBe(201);
      const body = (await res.json()) as { id: string; total: number };
      expect(body.id).toBe(PEDIDO_ID);
      expect(pedidoModel.insertarPedidoCabecera).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ total: 2000 })
      );
      expect(productoModel.descontarStockProducto).toHaveBeenCalledWith(
        expect.anything(),
        PROD_ID,
        2
      );
    });

    it('aplica descuento mayorista del 10 % en el servidor desde 10 unidades', async () => {
      vi.mocked(cooperativaModel.buscarCooperativaActiva).mockResolvedValueOnce({
        id: COOP_ID,
        activa: true,
      });
      vi.mocked(productoModel.buscarProductosParaPedido).mockResolvedValueOnce([
        {
          id: PROD_ID,
          cooperativaId: COOP_ID,
          precio: '1000',
          stock: 15,
          activo: true,
          fechaEliminacion: null,
        },
      ]);
      vi.mocked(pedidoModel.insertarPedidoCabecera).mockResolvedValueOnce({
        ...cabeceraEjemplo,
        total: 9000,
      });
      vi.mocked(itemPedidoModel.insertarItemsPedido).mockResolvedValueOnce([
        { ...itemEjemplo, cantidad: 10, descuento: 0.1 },
      ]);
      vi.mocked(productoModel.descontarStockProducto).mockResolvedValue();

      const res = await fetch(`${baseUrl}/api/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenComprador}`,
        },
        body: JSON.stringify({
          cooperativaId: COOP_ID,
          compradorNombre: 'Ana Pérez',
          compradorEmail: 'ana@ejemplo.com',
          items: [{ productoId: PROD_ID, cantidad: 10 }],
        }),
      });

      expect(res.status).toBe(201);
      expect(pedidoModel.insertarPedidoCabecera).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ total: 9000 })
      );
      expect(itemPedidoModel.insertarItemsPedido).toHaveBeenCalledWith(
        expect.anything(),
        PEDIDO_ID,
        COOP_ID,
        [
          {
            productoId: PROD_ID,
            cantidad: 10,
            precioUnitario: 1000,
            descuento: 0.1,
          },
        ]
      );
    });

    it('responde 400 si el pedido no tiene productos', async () => {
      const res = await fetch(`${baseUrl}/api/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenComprador}`,
        },
        body: JSON.stringify({
          cooperativaId: COOP_ID,
          compradorNombre: 'Ana Pérez',
          compradorEmail: 'ana@ejemplo.com',
          items: [],
        }),
      });

      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({
        error: 'El pedido debe contener al menos un producto',
      });
    });

    it('responde 400 si algún producto pertenece a otra cooperativa', async () => {
      vi.mocked(cooperativaModel.buscarCooperativaActiva).mockResolvedValueOnce({
        id: COOP_ID,
        activa: true,
      });
      vi.mocked(productoModel.buscarProductosParaPedido).mockResolvedValueOnce([
        {
          id: PROD_ID,
          cooperativaId: OTRA_COOP_ID,
          precio: '1000',
          stock: 5,
          activo: true,
          fechaEliminacion: null,
        },
      ]);

      const res = await fetch(`${baseUrl}/api/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenComprador}`,
        },
        body: JSON.stringify({
          cooperativaId: COOP_ID,
          compradorNombre: 'Ana Pérez',
          compradorEmail: 'ana@ejemplo.com',
          items: [{ productoId: PROD_ID, cantidad: 1 }],
        }),
      });

      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({
        error: 'Todos los productos deben pertenecer a la misma cooperativa',
      });
    });

    it('responde 404 si la cooperativa no existe', async () => {
      vi.mocked(cooperativaModel.buscarCooperativaActiva).mockResolvedValueOnce(
        null
      );

      const res = await fetch(`${baseUrl}/api/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenComprador}`,
        },
        body: JSON.stringify({
          cooperativaId: COOP_ID,
          compradorNombre: 'Ana Pérez',
          compradorEmail: 'ana@ejemplo.com',
          items: [{ productoId: PROD_ID, cantidad: 1 }],
        }),
      });

      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({
        error: 'Cooperativa o producto no encontrado',
      });
    });

    it('responde 409 si no hay stock suficiente', async () => {
      vi.mocked(cooperativaModel.buscarCooperativaActiva).mockResolvedValueOnce({
        id: COOP_ID,
        activa: true,
      });
      vi.mocked(productoModel.buscarProductosParaPedido).mockResolvedValueOnce([
        {
          id: PROD_ID,
          cooperativaId: COOP_ID,
          precio: '1000',
          stock: 1,
          activo: true,
          fechaEliminacion: null,
        },
      ]);

      const res = await fetch(`${baseUrl}/api/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenComprador}`,
        },
        body: JSON.stringify({
          cooperativaId: COOP_ID,
          compradorNombre: 'Ana Pérez',
          compradorEmail: 'ana@ejemplo.com',
          items: [{ productoId: PROD_ID, cantidad: 3 }],
        }),
      });

      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({
        error: 'Stock insuficiente para el producto',
      });
    });
  });

  describe('GET /api/pedidos', () => {
    it('responde 401 si no se envía token JWT', async () => {
      const res = await fetch(`${baseUrl}/api/pedidos`);
      expect(res.status).toBe(401);
    });

    it('responde 400 si el parámetro fecha tiene formato o calendario inválido', async () => {
      const resFormato = await fetch(`${baseUrl}/api/pedidos?fecha=11-12-2026`, {
        headers: { Authorization: `Bearer ${tokenCooperativa}` },
      });
      expect(resFormato.status).toBe(400);
      expect(await resFormato.json()).toEqual({
        error: 'Fecha inválida (use YYYY-MM-DD)',
      });

      const resInexistente = await fetch(
        `${baseUrl}/api/pedidos?fecha=2026-02-30`,
        {
          headers: { Authorization: `Bearer ${tokenCooperativa}` },
        }
      );
      expect(resInexistente.status).toBe(400);
      expect(await resInexistente.json()).toEqual({
        error: 'Fecha inválida (use YYYY-MM-DD)',
      });
    });

    it('responde 400 si el parámetro orden es inválido', async () => {
      const res = await fetch(`${baseUrl}/api/pedidos?orden=alfabetico`, {
        headers: { Authorization: `Bearer ${tokenCooperativa}` },
      });
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: 'Parámetro orden inválido' });
    });

    it('devuelve 200 con los pedidos del día de la cooperativa ordenados por prioridad de estado (pendiente primero)', async () => {
      const pedidoEntregado = {
        ...cabeceraEjemplo,
        id: '3fa85f64-5717-4562-b3fc-2c963f66afa1',
        estado: 'entregado' as EstadoPedido,
        fechaCreacion: new Date('2026-12-11T09:00:00Z'),
      };
      const pedidoPendienteTarde = {
        ...cabeceraEjemplo,
        id: '3fa85f64-5717-4562-b3fc-2c963f66afa2',
        estado: 'pendiente' as EstadoPedido,
        fechaCreacion: new Date('2026-12-11T11:30:00Z'),
      };
      const pedidoCancelado = {
        ...cabeceraEjemplo,
        id: '3fa85f64-5717-4562-b3fc-2c963f66afa3',
        estado: 'cancelado' as EstadoPedido,
        fechaCreacion: new Date('2026-12-11T08:00:00Z'),
      };
      const pedidoPreparado = {
        ...cabeceraEjemplo,
        id: '3fa85f64-5717-4562-b3fc-2c963f66afa4',
        estado: 'preparado' as EstadoPedido,
        fechaCreacion: new Date('2026-12-11T10:00:00Z'),
      };
      const pedidoPendienteTemprano = {
        ...cabeceraEjemplo,
        id: '3fa85f64-5717-4562-b3fc-2c963f66afa5',
        estado: 'pendiente' as EstadoPedido,
        fechaCreacion: new Date('2026-12-11T09:30:00Z'),
      };

      vi.mocked(
        pedidoModel.listarPedidosCabeceraPorCooperativa
      ).mockResolvedValueOnce([
        pedidoEntregado,
        pedidoPendienteTarde,
        pedidoCancelado,
        pedidoPreparado,
        pedidoPendienteTemprano,
      ]);
      vi.mocked(itemPedidoModel.buscarItemsPorPedidoId).mockResolvedValue([
        itemEjemplo,
      ]);

      const res = await fetch(
        `${baseUrl}/api/pedidos?fecha=2026-12-11&orden=estado`,
        {
          headers: { Authorization: `Bearer ${tokenCooperativa}` },
        }
      );

      expect(res.status).toBe(200);
      expect(
        pedidoModel.listarPedidosCabeceraPorCooperativa
      ).toHaveBeenCalledWith(COOP_ID, {
        fecha: '2026-12-11',
        orden: 'estado',
      });

      const body = (await res.json()) as Array<{
        id: string;
        estado: EstadoPedido;
      }>;
      expect(body.map((p) => p.estado)).toEqual([
        'pendiente',
        'pendiente',
        'preparado',
        'entregado',
        'cancelado',
      ]);
      expect(body[0].id).toBe(pedidoPendienteTemprano.id);
      expect(body[1].id).toBe(pedidoPendienteTarde.id);
    });
  });

  describe('GET /api/pedidos/:id', () => {
    it('responde 401 si no se envía token JWT', async () => {
      const res = await fetch(`${baseUrl}/api/pedidos/${PEDIDO_ID}`);
      expect(res.status).toBe(401);
    });

    it('responde 403 si otro comprador intenta consultar el pedido', async () => {
      vi.mocked(pedidoModel.buscarPedidoCabeceraPorId).mockResolvedValueOnce(
        cabeceraEjemplo
      );

      const res = await fetch(`${baseUrl}/api/pedidos/${PEDIDO_ID}`, {
        headers: { Authorization: `Bearer ${tokenOtroComprador}` },
      });
      expect(res.status).toBe(403);
      expect(await res.json()).toEqual({
        error: 'No tenés permiso para acceder a este pedido',
      });
    });

    it('responde 400 si el ID no es UUID', async () => {
      const res = await fetch(`${baseUrl}/api/pedidos/no-uuid`, {
        headers: { Authorization: `Bearer ${tokenComprador}` },
      });
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({
        error: 'ID de pedido inválido (debe ser UUID)',
      });
    });

    it('responde 404 si el pedido no existe', async () => {
      vi.mocked(pedidoModel.buscarPedidoCabeceraPorId).mockResolvedValueOnce(
        null
      );

      const res = await fetch(`${baseUrl}/api/pedidos/${PEDIDO_ID}`, {
        headers: { Authorization: `Bearer ${tokenComprador}` },
      });
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ error: 'Pedido no encontrado' });
    });

    it('responde 200 con el pedido encontrado', async () => {
      vi.mocked(pedidoModel.buscarPedidoCabeceraPorId).mockResolvedValueOnce(
        cabeceraEjemplo
      );
      vi.mocked(itemPedidoModel.buscarItemsPorPedidoId).mockResolvedValueOnce([
        itemEjemplo,
      ]);

      const res = await fetch(`${baseUrl}/api/pedidos/${PEDIDO_ID}`, {
        headers: { Authorization: `Bearer ${tokenComprador}` },
      });
      expect(res.status).toBe(200);
      const body = (await res.json()) as { id: string };
      expect(body.id).toBe(PEDIDO_ID);
    });
  });

  describe('PATCH /api/pedidos/:id/estado', () => {
    it('responde 401 si el token JWT es inválido', async () => {
      const res = await fetch(`${baseUrl}/api/pedidos/${PEDIDO_ID}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer token-invalido',
        },
        body: JSON.stringify({ estado: 'preparado' }),
      });
      expect(res.status).toBe(401);
    });

    it('responde 403 si un comprador o una cooperativa ajena intenta cambiar el estado', async () => {
      vi.mocked(
        pedidoModel.buscarPedidoCabeceraParaActualizar
      ).mockResolvedValueOnce(cabeceraEjemplo);

      const resComprador = await fetch(
        `${baseUrl}/api/pedidos/${PEDIDO_ID}/estado`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenComprador}`,
          },
          body: JSON.stringify({ estado: 'preparado' }),
        }
      );
      expect(resComprador.status).toBe(403);

      vi.mocked(
        pedidoModel.buscarPedidoCabeceraParaActualizar
      ).mockResolvedValueOnce(cabeceraEjemplo);

      const resOtraCoop = await fetch(
        `${baseUrl}/api/pedidos/${PEDIDO_ID}/estado`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tokenOtraCooperativa}`,
          },
          body: JSON.stringify({ estado: 'preparado' }),
        }
      );
      expect(resOtraCoop.status).toBe(403);
    });

    it('responde 400 si el estado es inválido', async () => {
      const res = await fetch(`${baseUrl}/api/pedidos/${PEDIDO_ID}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenCooperativa}`,
        },
        body: JSON.stringify({ estado: 'desconocido' }),
      });

      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: 'Estado de pedido inválido' });
    });

    it('responde 409 si la transición no está permitida', async () => {
      vi.mocked(
        pedidoModel.buscarPedidoCabeceraParaActualizar
      ).mockResolvedValueOnce({
        ...cabeceraEjemplo,
        estado: 'entregado',
      });

      const res = await fetch(`${baseUrl}/api/pedidos/${PEDIDO_ID}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenCooperativa}`,
        },
        body: JSON.stringify({ estado: 'cancelado' }),
      });

      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({
        error: 'Transición de estado no permitida',
      });
    });

    it('responde 200 al cambiar a un estado válido', async () => {
      vi.mocked(
        pedidoModel.buscarPedidoCabeceraParaActualizar
      ).mockResolvedValueOnce(cabeceraEjemplo);
      vi.mocked(pedidoModel.actualizarEstadoPedidoEnDB).mockResolvedValueOnce({
        ...cabeceraEjemplo,
        estado: 'preparado',
      });
      vi.mocked(itemPedidoModel.buscarItemsPorPedidoId).mockResolvedValueOnce([
        itemEjemplo,
      ]);

      const res = await fetch(`${baseUrl}/api/pedidos/${PEDIDO_ID}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenCooperativa}`,
        },
        body: JSON.stringify({ estado: 'preparado' }),
      });

      expect(res.status).toBe(200);
      const body = (await res.json()) as { estado: string };
      expect(body.estado).toBe('preparado');
    });

    it('restaura el stock dentro de la transacción al cancelar un pedido', async () => {
      vi.mocked(
        pedidoModel.buscarPedidoCabeceraParaActualizar
      ).mockResolvedValueOnce(cabeceraEjemplo);
      vi.mocked(pedidoModel.actualizarEstadoPedidoEnDB).mockResolvedValueOnce({
        ...cabeceraEjemplo,
        estado: 'cancelado',
      });
      vi.mocked(itemPedidoModel.buscarItemsPorPedidoId).mockResolvedValueOnce([
        itemEjemplo,
      ]);
      vi.mocked(productoModel.restaurarStockProducto).mockResolvedValue();

      const res = await fetch(`${baseUrl}/api/pedidos/${PEDIDO_ID}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenCooperativa}`,
        },
        body: JSON.stringify({ estado: 'cancelado' }),
      });

      expect(res.status).toBe(200);
      expect(productoModel.restaurarStockProducto).toHaveBeenCalledWith(
        expect.anything(),
        PROD_ID,
        2
      );
    });
  });
});
