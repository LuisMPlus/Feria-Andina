import { Router } from 'express';
import { autenticarJwt } from '../../../middlewares/auth.js';
import {
  getPedidoPorId,
  getPedidos,
  patchEstadoPedido,
  postPedido,
} from '../controllers/pedido.controller.js';
import {
  validarCrearPedidoBody,
  validarEstadoPedidoBody,
  validarIdPedidoParam,
} from '../validators/pedido.validation.js';

export const pedidoRouter = Router();

pedidoRouter.get('/', autenticarJwt, getPedidos);
pedidoRouter.post('/', autenticarJwt, validarCrearPedidoBody, postPedido);
pedidoRouter.get('/:id', autenticarJwt, validarIdPedidoParam, getPedidoPorId);
pedidoRouter.patch(
  '/:id/estado',
  autenticarJwt,
  validarIdPedidoParam,
  validarEstadoPedidoBody,
  patchEstadoPedido
);
