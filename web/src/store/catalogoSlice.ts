import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { obtenerJson } from '../services/api';
import type { Producto } from '../types';

/**
 * Estados posibles de la carga del catálogo.
 */
export type EstadoCarga = 'inactivo' | 'cargando' | 'exitoso' | 'error';

/**
 * Estado del slice de catálogo en Redux.
 */
export interface CatalogoState {
  productos: Producto[];
  estado: EstadoCarga;
  error: string | null;
}

const initialState: CatalogoState = {
  productos: [],
  estado: 'inactivo',
  error: null,
};

/**
 * Parámetros para consultar productos paginados de una cooperativa.
 */
export interface CargarCatalogoParams {
  cooperativaId: string;
  pagina?: number;
  limite?: number;
}

/**
 * Thunk asíncrono que obtiene el listado de productos desde la API.
 *
 * @param params Parámetros de filtro por cooperativa y paginación.
 * @returns Arreglo de productos activos de la cooperativa.
 */
export const cargarCatalogo = createAsyncThunk<
  Producto[],
  CargarCatalogoParams,
  { rejectValue: string }
>('catalogo/cargar', async (params, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams({
      cooperativaId: params.cooperativaId,
    });
    if (params.pagina !== undefined) {
      query.set('pagina', String(params.pagina));
    }
    if (params.limite !== undefined) {
      query.set('limite', String(params.limite));
    }

    return await obtenerJson<Producto[]>(`/productos?${query.toString()}`);
  } catch (err) {
    const mensaje =
      err instanceof Error ? err.message : 'No se pudo cargar el catálogo';
    return rejectWithValue(mensaje);
  }
});

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState,
  reducers: {
    limpiarCatalogo(state) {
      state.productos = [];
      state.estado = 'inactivo';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarCatalogo.pending, (state) => {
        state.estado = 'cargando';
        state.error = null;
      })
      .addCase(cargarCatalogo.fulfilled, (state, action) => {
        state.estado = 'exitoso';
        state.productos = action.payload;
      })
      .addCase(cargarCatalogo.rejected, (state, action) => {
        state.estado = 'error';
        state.error =
          action.payload ?? 'Ocurrió un error al cargar los productos';
      });
  },
});

export const { limpiarCatalogo } = catalogoSlice.actions;
export default catalogoSlice.reducer;
