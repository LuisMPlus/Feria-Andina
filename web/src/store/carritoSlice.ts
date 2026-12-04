import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { calcularTotal } from '../carrito/calcularTotal';
import type { ItemCarrito } from '../types';

export interface CarritoState {
  items: ItemCarrito[];
  total: number;
}

const initialState: CarritoState = {
  items: [],
  total: 0,
};

const carritoSlice = createSlice({
  name: 'carrito',
  initialState,
  reducers: {
    agregarItem(state, action: PayloadAction<ItemCarrito>) {
      const existente = state.items.find(
        (item) => item.productoId === action.payload.productoId
      );
      if (existente) {
        existente.cantidad += action.payload.cantidad;
      } else {
        state.items.push(action.payload);
      }
      state.total = calcularTotal(state.items);
    },
    actualizarCantidad(
      state,
      action: PayloadAction<{ productoId: string; cantidad: number }>
    ) {
      const existente = state.items.find(
        (item) => item.productoId === action.payload.productoId
      );
      if (!existente) {
        return;
      }
      if (action.payload.cantidad <= 0) {
        state.items = state.items.filter(
          (item) => item.productoId !== action.payload.productoId
        );
      } else {
        existente.cantidad = action.payload.cantidad;
      }
      state.total = calcularTotal(state.items);
    },
    quitarItem(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        (item) => item.productoId !== action.payload
      );
      state.total = calcularTotal(state.items);
    },
    vaciarCarrito(state) {
      state.items = [];
      state.total = 0;
    },
  },
});

export const { agregarItem, actualizarCantidad, quitarItem, vaciarCarrito } =
  carritoSlice.actions;
export default carritoSlice.reducer;
