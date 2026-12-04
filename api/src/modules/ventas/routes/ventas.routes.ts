import { Router } from 'express';
import { autenticarJwt } from '../../../middlewares/auth.js';
import { getVentas } from '../controllers/ventas.controller.js';

export const ventasRouter = Router();

ventasRouter.get('/', autenticarJwt, getVentas);
