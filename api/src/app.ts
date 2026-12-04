import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { errorHandler } from './middlewares/errorHandler.js';
import { crearRateLimiter } from './middlewares/rateLimiter.js';
import { authRouter } from './modules/auth/routes/auth.routes.js';
import { cooperativaRouter } from './modules/cooperativas/routes/cooperativa.routes.js';
import { pedidoRouter } from './modules/pedidos/routes/pedido.routes.js';
import { productosRouter } from './modules/productos/routes/productos.routes.js';
import { ventasRouter } from './modules/ventas/routes/ventas.routes.js';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

const rateLimitPedidos = crearRateLimiter({
  ventanaMs: 60_000,
  maximo: 60,
});

app.use('/api/auth', rateLimitPedidos, authRouter);
app.use('/api/cooperativas', cooperativaRouter);
app.use('/api/pedidos', rateLimitPedidos, pedidoRouter);
app.use('/api/productos', productosRouter);
app.use('/api/ventas', ventasRouter);

app.use(errorHandler);
