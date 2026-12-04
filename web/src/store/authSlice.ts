import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface UsuarioAuth {
  id: string;
  nombre: string;
  email: string;
  rol: 'comprador' | 'cooperativa' | 'admin';
  cooperativaId?: string;
}

export interface AuthState {
  usuario: UsuarioAuth | null;
  token: string | null;
}

const initialState: AuthState = {
  usuario: null,
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    establecerSesion(
      state,
      action: PayloadAction<{ usuario: UsuarioAuth; token: string }>
    ) {
      state.usuario = action.payload.usuario;
      state.token = action.payload.token;
    },
    cerrarSesion(state) {
      state.usuario = null;
      state.token = null;
    },
  },
});

export const { establecerSesion, cerrarSesion } = authSlice.actions;
export default authSlice.reducer;
