import { Router } from 'express';
import { autenticarJwt } from '../../../middlewares/auth.js';
import {
  deleteProducto,
  getProductos,
  patchProducto,
  postProducto,
} from '../controllers/productos.controller.js';
import {
  validarActualizarProductoBody,
  validarCrearProductoBody,
  validarIdProductoParam,
} from '../validators/productos.validation.js';

/**
 * Router de Express para los endpoints de productos.
 */
export const productosRouter = Router();

productosRouter.get('/', getProductos);
productosRouter.post('/', autenticarJwt, validarCrearProductoBody, postProducto);
productosRouter.patch(
  '/:id',
  autenticarJwt,
  validarIdProductoParam,
  validarActualizarProductoBody,
  patchProducto
);
productosRouter.delete(
  '/:id',
  autenticarJwt,
  validarIdProductoParam,
  deleteProducto
);
