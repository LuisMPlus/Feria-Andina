export type EstadoPedido = 'pendiente' | 'preparado' | 'entregado' | 'cancelado';

export interface Cooperativa {
  id: string;
  nombre: string;
  cuit: string;
  email: string;
  telefono?: string;
  ubicacion: string;
  activa: boolean;
  fechaCreacion: Date;
  fechaModificacion: Date;
  fechaEliminacion?: Date;
}

export interface Producto {
  id: string;
  cooperativaId: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  activo: boolean;
  fechaCreacion: Date;
  fechaModificacion: Date;
  fechaEliminacion?: Date;
}

export interface ItemPedido {
  id: string;
  pedidoId: string;
  productoId: string;
  cooperativaId: string;
  cantidad: number;
  precioUnitario: number;
  descuento?: number;
}

export interface Pedido {
  id: string;
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  estado: EstadoPedido;
  total: number;
  items: readonly ItemPedido[];
  fechaCreacion: Date;
  fechaModificacion: Date;
}
