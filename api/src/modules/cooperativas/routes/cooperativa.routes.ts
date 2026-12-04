import { Router } from 'express';
import { getCooperativas } from '../controllers/cooperativa.controller.js';

export const cooperativaRouter = Router();

cooperativaRouter.get('/', getCooperativas);
