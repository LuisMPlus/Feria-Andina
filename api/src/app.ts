import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { errorHandler } from './middlewares/errorHandler.js';
import { pedidoRouter } from './modules/pedidos/pedido.routes.js';
import { productosRouter } from './productos/productos.routes.js';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.use('/api/pedidos', pedidoRouter);
app.use('/productos', productosRouter);

app.use(errorHandler);
