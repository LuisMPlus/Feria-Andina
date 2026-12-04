import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, Chip, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { enviarJson } from '../services/api';
import { cerrarSesion, establecerSesion, type UsuarioAuth } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import styles from './AuthPanel.module.css';

const loginSchema = z.object({
  email: z.string().trim().email('Ingresá un email válido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

const registroSchema = z
  .object({
    nombre: z.string().trim().min(2, 'Mínimo 2 caracteres'),
    email: z.string().trim().email('Ingresá un email válido'),
    password: z.string().min(6, 'Mínimo 6 caracteres'),
    confirmarPassword: z.string().min(1, 'Confirmá tu contraseña'),
  })
  .refine((datos) => datos.password === datos.confirmarPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmarPassword'],
  });

type LoginFormValues = z.infer<typeof loginSchema>;
type RegistroFormValues = z.infer<typeof registroSchema>;

interface RespuestaAuth {
  token: string;
  usuario: UsuarioAuth;
}

/**
 * Panel de autenticación con pestañas de Login y Registro validado con `react-hook-form` y `zod`.
 */
export function AuthPanel() {
  const dispatch = useAppDispatch();
  const { usuario } = useAppSelector((state) => state.auth);
  const [modo, setModo] = useState<'login' | 'registro'>('login');
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  const formLogin = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const formRegistro = useForm<RegistroFormValues>({
    resolver: zodResolver(registroSchema),
    defaultValues: {
      nombre: '',
      email: '',
      password: '',
      confirmarPassword: '',
    },
  });

  const onLogin = async (datos: LoginFormValues) => {
    setErrorServidor(null);
    try {
      const resp = await enviarJson<LoginFormValues, RespuestaAuth>(
        '/auth/login',
        'POST',
        datos
      );
      dispatch(establecerSesion(resp));
      formLogin.reset();
    } catch (err) {
      setErrorServidor(
        err instanceof Error ? err.message : 'Error al iniciar sesión'
      );
    }
  };

  const onRegistro = async (datos: RegistroFormValues) => {
    setErrorServidor(null);
    try {
      const resp = await enviarJson<
        Omit<RegistroFormValues, 'confirmarPassword'>,
        RespuestaAuth
      >('/auth/registro', 'POST', {
        nombre: datos.nombre,
        email: datos.email,
        password: datos.password,
      });
      dispatch(establecerSesion(resp));
      formRegistro.reset();
    } catch (err) {
      setErrorServidor(
        err instanceof Error ? err.message : 'Error al registrar usuario'
      );
    }
  };

  if (usuario) {
    return (
      <section className={styles.contenedor} aria-label="Sesión de usuario">
        <div className={styles.sesionActiva}>
          <div>
            <Typography variant="subtitle1" fontWeight={600}>
              Hola, {usuario.nombre}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {usuario.email}{' '}
              <Chip label={usuario.rol} size="small" color="primary" />
            </Typography>
          </div>
          <Button
            variant="outlined"
            size="small"
            onClick={() => dispatch(cerrarSesion())}
          >
            Cerrar sesión
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.contenedor} aria-label="Autenticación">
      <Tabs
        value={modo}
        onChange={(_e, nuevoModo: 'login' | 'registro') => {
          setModo(nuevoModo);
          setErrorServidor(null);
        }}
      >
        <Tab label="Iniciar sesión" value="login" />
        <Tab label="Registrarse" value="registro" />
      </Tabs>

      {errorServidor && (
        <Alert severity="error" sx={{ mt: 1.5 }}>
          {errorServidor}
        </Alert>
      )}

      {modo === 'login' ? (
        <form
          className={styles.formulario}
          onSubmit={formLogin.handleSubmit(onLogin)}
          noValidate
        >
          <TextField
            label="Email"
            type="email"
            size="small"
            error={Boolean(formLogin.formState.errors.email)}
            helperText={formLogin.formState.errors.email?.message}
            {...formLogin.register('email')}
          />
          <TextField
            label="Contraseña"
            type="password"
            size="small"
            error={Boolean(formLogin.formState.errors.password)}
            helperText={formLogin.formState.errors.password?.message}
            {...formLogin.register('password')}
          />
          <div className={styles.botonEnviar}>
            <Button
              type="submit"
              variant="contained"
              disabled={formLogin.formState.isSubmitting}
            >
              Ingresar
            </Button>
          </div>
        </form>
      ) : (
        <form
          className={styles.formulario}
          onSubmit={formRegistro.handleSubmit(onRegistro)}
          noValidate
        >
          <TextField
            label="Nombre"
            size="small"
            error={Boolean(formRegistro.formState.errors.nombre)}
            helperText={formRegistro.formState.errors.nombre?.message}
            {...formRegistro.register('nombre')}
          />
          <TextField
            label="Email"
            type="email"
            size="small"
            error={Boolean(formRegistro.formState.errors.email)}
            helperText={formRegistro.formState.errors.email?.message}
            {...formRegistro.register('email')}
          />
          <TextField
            label="Contraseña"
            type="password"
            size="small"
            error={Boolean(formRegistro.formState.errors.password)}
            helperText={formRegistro.formState.errors.password?.message}
            {...formRegistro.register('password')}
          />
          <TextField
            label="Confirmar contraseña"
            type="password"
            size="small"
            error={Boolean(formRegistro.formState.errors.confirmarPassword)}
            helperText={formRegistro.formState.errors.confirmarPassword?.message}
            {...formRegistro.register('confirmarPassword')}
          />
          <div className={styles.botonEnviar}>
            <Button
              type="submit"
              variant="contained"
              disabled={formRegistro.formState.isSubmitting}
            >
              Crear cuenta
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
