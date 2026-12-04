export type EstadoPedido = 'pendiente' | 'preparado' | 'entregado' | 'cancelado';

export interface Cooperativa {
  id: string;
  nombre: string;
  ubicacion: string;
}

export interface Producto {
  id: string;
  cooperativaId: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  categoria?: string;
}

export interface ItemCarrito {
  productoId: string;
  cooperativaId: string;
  nombre: string;
  precio: number;
  cantidad: number;
  descuento?: number;
}

export interface Pedido {
  id: string;
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  estado: EstadoPedido;
  total: number;
  fechaCreacion: string;
  fechaModificacion: string;
}
