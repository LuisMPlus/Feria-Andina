import 'dotenv/config';
import { randomBytes, scryptSync } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';

const directorioActual = dirname(fileURLToPath(import.meta.url));

function hashearPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

async function ejecutarSeed(): Promise<void> {
  const schemaSql = await readFile(
    resolve(directorioActual, 'schema.sql'),
    'utf8'
  );
  const seedSql = await readFile(
    resolve(directorioActual, 'seed.sql'),
    'utf8'
  );

  await pool.query(schemaSql);
  await pool.query(seedSql);

  const passwordHash = hashearPassword('secreto123');
  await pool.query(
    `INSERT INTO usuarios (nombre, email, password_hash, rol, cooperativa_id)
     VALUES
       (
         'Cooperativa Valle Andino',
         'coop@valleandino.org',
         $1,
         'cooperativa',
         '550e8400-e29b-41d4-a716-446655440000'
       ),
       (
         'Administrador Feria Andina',
         'admin@feriaandina.org',
         $1,
         'admin',
         NULL
       )
     ON CONFLICT (email) DO NOTHING`,
    [passwordHash]
  );

  console.log('Base de datos inicializada con registros y roles de prueba.');
}

ejecutarSeed()
  .catch((error: unknown) => {
    console.error('Error al ejecutar el seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
