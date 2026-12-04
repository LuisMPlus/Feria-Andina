import { Router } from 'express';
import { getProductos } from './productos.controller.js';

/**
 * Router de Express para los endpoints de productos.
 */
export const productosRouter = Router();

productosRouter.get('/', getProductos);
