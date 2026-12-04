import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { firmarJwt, type RolUsuario } from '../../../middlewares/auth.js';
import { ErrorReglaNegocio } from '../../pedidos/helpers/pedido.helper.js';
import {
  buscarUsuarioPorEmail,
  crearUsuarioEnDB,
} from '../models/usuario.model.js';

export interface UsuarioPublico {
  id: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
  cooperativaId?: string;
}

export interface RespuestaAuth {
  token: string;
  usuario: UsuarioPublico;
}

export interface RegistroInput {
  nombre: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

function hashearPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verificarPassword(password: string, guardado: string): boolean {
  const [salt, hashGuardado] = guardado.split(':');
  if (!salt || !hashGuardado) {
    return false;
  }
  const hashRecibido = scryptSync(password, salt, 64);
  const bufGuardado = Buffer.from(hashGuardado, 'hex');
  if (hashRecibido.length !== bufGuardado.length) {
    return false;
  }
  return timingSafeEqual(hashRecibido, bufGuardado);
}

/**
 * Registra un nuevo usuario comprador y devuelve su token JWT.
 */
export async function registrarUsuario(
  datos: RegistroInput
): Promise<RespuestaAuth> {
  const emailNormalizado = datos.email.trim().toLowerCase();
  const existente = await buscarUsuarioPorEmail(emailNormalizado);
  if (existente) {
    throw new ErrorReglaNegocio('El email ya está registrado', 409);
  }

  const passwordHash = hashearPassword(datos.password);
  const usuario = await crearUsuarioEnDB({
    nombre: datos.nombre.trim(),
    email: emailNormalizado,
    passwordHash,
    rol: 'comprador',
  });

  const token = firmarJwt({
    sub: usuario.id,
    email: usuario.email,
    rol: usuario.rol,
    ...(usuario.cooperativaId ? { cooperativaId: usuario.cooperativaId } : {}),
  });

  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      ...(usuario.cooperativaId ? { cooperativaId: usuario.cooperativaId } : {}),
    },
  };
}

/**
 * Autentica un usuario por email y contraseña devolviendo su token JWT.
 */
export async function iniciarSesion(datos: LoginInput): Promise<RespuestaAuth> {
  const emailNormalizado = datos.email.trim().toLowerCase();
  const usuario = await buscarUsuarioPorEmail(emailNormalizado);
  if (!usuario || !verificarPassword(datos.password, usuario.passwordHash)) {
    throw new ErrorReglaNegocio('Credenciales inválidas', 401);
  }

  const token = firmarJwt({
    sub: usuario.id,
    email: usuario.email,
    rol: usuario.rol,
    ...(usuario.cooperativaId ? { cooperativaId: usuario.cooperativaId } : {}),
  });

  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      ...(usuario.cooperativaId ? { cooperativaId: usuario.cooperativaId } : {}),
    },
  };
}
