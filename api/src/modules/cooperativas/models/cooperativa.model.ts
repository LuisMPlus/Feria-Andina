import type { PoolClient } from 'pg';
import { pool } from '../../../config/db.js';
import type { Cooperativa } from '../../../types.js';

interface CooperativaRow {
  id: string;
  nombre: string;
  cuit: string;
  email: string;
  telefono: string | null;
  ubicacion: string;
  activa: boolean;
  fechaCreacion: Date;
  fechaModificacion: Date;
  fechaEliminacion: Date | null;
}

export interface CooperativaBasicaRow {
  id: string;
  activa: boolean;
}

function mapearCooperativa(row: CooperativaRow): Cooperativa {
  return {
    id: row.id,
    nombre: row.nombre,
    cuit: row.cuit,
    email: row.email,
    ...(row.telefono !== null ? { telefono: row.telefono } : {}),
    ubicacion: row.ubicacion,
    activa: row.activa,
    fechaCreacion: row.fechaCreacion,
    fechaModificacion: row.fechaModificacion,
    ...(row.fechaEliminacion !== null
      ? { fechaEliminacion: row.fechaEliminacion }
      : {}),
  };
}

/**
 * Busca una cooperativa no eliminada por su UUID dentro de una transacción.
 */
export async function buscarCooperativaActiva(
  client: PoolClient,
  cooperativaId: string
): Promise<CooperativaBasicaRow | null> {
  const { rows } = await client.query<CooperativaBasicaRow>(
    `SELECT id, activa
     FROM cooperativas
     WHERE id = $1 AND fecha_eliminacion IS NULL`,
    [cooperativaId]
  );
  return rows[0] ?? null;
}

/**
 * Lista todas las cooperativas activas y no eliminadas.
 */
export async function listarCooperativasActivas(): Promise<Cooperativa[]> {
  const { rows } = await pool.query<CooperativaRow>(
    `SELECT id, nombre, cuit, email, telefono, ubicacion, activa,
            fecha_creacion AS "fechaCreacion",
            fecha_modificacion AS "fechaModificacion",
            fecha_eliminacion AS "fechaEliminacion"
     FROM cooperativas
     WHERE activa = TRUE AND fecha_eliminacion IS NULL
     ORDER BY nombre ASC`
  );
  return rows.map(mapearCooperativa);
}

/**
 * Obtiene una cooperativa completa por su UUID.
 */
export async function buscarCooperativaPorId(
  id: string
): Promise<Cooperativa | null> {
  const { rows } = await pool.query<CooperativaRow>(
    `SELECT id, nombre, cuit, email, telefono, ubicacion, activa,
            fecha_creacion AS "fechaCreacion",
            fecha_modificacion AS "fechaModificacion",
            fecha_eliminacion AS "fechaEliminacion"
     FROM cooperativas
     WHERE id = $1 AND fecha_eliminacion IS NULL`,
    [id]
  );
  return rows[0] ? mapearCooperativa(rows[0]) : null;
}
