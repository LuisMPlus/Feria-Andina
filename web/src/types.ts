export type EstadoPedido = 'pendiente' | 'preparado' | 'entregado' | 'cancelado';

export interface Cooperativa {
  id: string;
  nombre: string;
  ubicacion: string;
}

export interface Producto {
  id: string;
  cooperativaId?: string;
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
  items: ItemPedido[];
  fechaCreacion: string;
  fechaModificacion: string;
}

export interface VentaPorProducto {
  productoId: string;
  nombre: string;
  unidadesVendidas: number;
  totalVendido: number;
}

export interface VentaPorMes {
  mes: string;
  cantidadPedidos: number;
  totalVendido: number;
}

export interface PanelVentas {
  porProducto: VentaPorProducto[];
  porMes: VentaPorMes[];
}
