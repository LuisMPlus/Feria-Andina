import { Router } from 'express';
import { postLogin, postRegistro } from '../controllers/auth.controller.js';
import {
  validarLoginBody,
  validarRegistroBody,
} from '../validators/auth.validation.js';

export const authRouter = Router();

authRouter.post('/registro', validarRegistroBody, postRegistro);
authRouter.post('/login', validarLoginBody, postLogin);
