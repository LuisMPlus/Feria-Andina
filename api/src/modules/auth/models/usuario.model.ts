import { pool } from '../../../config/db.js';
import type { RolUsuario } from '../../../middlewares/auth.js';

export interface UsuarioRow {
  id: string;
  nombre: string;
  email: string;
  passwordHash: string;
  rol: RolUsuario;
  cooperativaId: string | null;
  fechaCreacion: Date;
}

export interface CrearUsuarioDB {
  nombre: string;
  email: string;
  passwordHash: string;
  rol?: RolUsuario;
}

/**
 * Busca un usuario por su email normalizado en minúsculas.
 */
export async function buscarUsuarioPorEmail(
  email: string
): Promise<UsuarioRow | null> {
  const { rows } = await pool.query<UsuarioRow>(
    `SELECT id, nombre, email, password_hash AS "passwordHash", rol,
            cooperativa_id AS "cooperativaId",
            fecha_creacion AS "fechaCreacion"
     FROM usuarios
     WHERE email = $1`,
    [email]
  );
  return rows[0] ?? null;
}

/**
 * Inserta un nuevo usuario en PostgreSQL.
 */
export async function crearUsuarioEnDB(
  datos: CrearUsuarioDB
): Promise<UsuarioRow> {
  const { rows } = await pool.query<UsuarioRow>(
    `INSERT INTO usuarios (nombre, email, password_hash, rol)
     VALUES ($1, $2, $3, $4)
     RETURNING id, nombre, email, password_hash AS "passwordHash", rol,
               cooperativa_id AS "cooperativaId",
               fecha_creacion AS "fechaCreacion"`,
    [datos.nombre, datos.email, datos.passwordHash, datos.rol ?? 'comprador']
  );
  return rows[0];
}
