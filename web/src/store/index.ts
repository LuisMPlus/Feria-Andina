import { configureStore } from '@reduxjs/toolkit';
import carritoReducer from './carritoSlice';
import catalogoReducer from './catalogoSlice';

/**
 * Store global de Redux Toolkit de Feria Andina.
 */
export const store = configureStore({
  reducer: {
    carrito: carritoReducer,
    catalogo: catalogoReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
