import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { store } from '../store';
import { AuthPanel } from './AuthPanel';

describe('AuthPanel', () => {
  afterEach(() => {
    cleanup();
  });

  it('muestra errores de validación de zod al enviar login vacío', async () => {
    render(
      <Provider store={store}>
        <AuthPanel />
      </Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    await waitFor(() => {
      expect(screen.getByText('Ingresá un email válido')).toBeDefined();
      expect(screen.getByText('La contraseña es obligatoria')).toBeDefined();
    });
  });

  it('cambia a la pestaña de registro y valida contraseñas distintas', async () => {
    render(
      <Provider store={store}>
        <AuthPanel />
      </Provider>
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Registrarse' }));

    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'Ana Pérez' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'ana@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: '123456' },
    });
    fireEvent.change(screen.getByLabelText('Confirmar contraseña'), {
      target: { value: '654321' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() => {
      expect(screen.getByText('Las contraseñas no coinciden')).toBeDefined();
    });
  });
});
