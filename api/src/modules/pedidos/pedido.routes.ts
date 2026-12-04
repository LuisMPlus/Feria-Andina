import { Router } from 'express';
import {
  getPedidoPorId,
  patchEstadoPedido,
  postPedido,
} from './pedido.controller.js';
import {
  validarCrearPedidoBody,
  validarEstadoPedidoBody,
  validarIdPedidoParam,
} from './pedido.validation.js';

export const pedidoRouter = Router();

pedidoRouter.post('/', validarCrearPedidoBody, postPedido);
pedidoRouter.get('/:id', validarIdPedidoParam, getPedidoPorId);
pedidoRouter.patch(
  '/:id/estado',
  validarIdPedidoParam,
  validarEstadoPedidoBody,
  patchEstadoPedido
);
