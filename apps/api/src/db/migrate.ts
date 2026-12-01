import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { PoolClient } from 'pg';
import { pool, closePostgres } from './postgres.js';
import { logger } from '../lib/logger.js';

// apps/api/src/db -> root -> db/migrations
const MIGRATIONS_DIR = path.resolve(import.meta.dirname, '../../../../db/migrations');

const LOCK_KEY = 8675309;

interface Migration {
  version: string;
  sql: string;
  checksum: string;
}

const checksumOf = (sql: string): string => createHash('sha256').update(sql).digest('hex');

async function loadMigrations(): Promise<Migration[]> {
  const files = (await readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith('.sql')).sort();

  return Promise.all(
    files.map(async (file) => {
      const sql = await readFile(path.join(MIGRATIONS_DIR, file), 'utf8');
      return { version: file, sql, checksum: checksumOf(sql) };
    }),
  );
}

async function ensureMigrationsTable(client: PoolClient): Promise<void> {
  await client.query(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    version text PRIMARY KEY,
    checksum text NOT NULL,
    applied_at timestamptz NOT NULL DEFAULT now()
  )
`);
}

async function applyMigration(client: PoolClient, migration: Migration): Promise<void> {
  const startedAt = Date.now();

  // One transaction per migration.
  await client.query('BEGIN');
  try {
    await client.query(migration.sql);
    await client.query('INSERT INTO schema_migrations (version, checksum) VALUES ($1, $2)', [
      migration.version,
      migration.checksum,
    ]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }

  logger.info({ version: migration.version, ms: Date.now() - startedAt }, 'migration applied');
}

export async function migrate(): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query('SELECT pg_advisory_lock($1)', [LOCK_KEY]);

    await ensureMigrationsTable(client);

    const { rows: applied } = await client.query<{ version: string; checksum: string }>(
      'SELECT version, checksum FROM schema_migrations',
    );

    const appliedByVersion = new Map(applied.map((row) => [row.version, row.checksum]));

    const migrations = await loadMigrations();
    let pending = 0;

    for (const migration of migrations) {
      const previousChecksum = appliedByVersion.get(migration.version);

      if (previousChecksum === undefined) {
        await applyMigration(client, migration);
        pending += 1;
        continue;
      }

      if (previousChecksum !== migration.checksum) {
        throw new Error(
          `Migration ${migration.version} has changed since it was applied. Migrations are immutable - add a new one instead.`,
        );
      }
    }

    logger.info({ applied: pending, total: migrations.length }, 'migrations up to date');
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [LOCK_KEY]);
    client.release();
  }
}

if (process.argv[1] === import.meta.filename) {
  try {
    await migrate();
  } catch (error) {
    logger.fatal({ err: error }, 'migration failed');
    await closePostgres();
    process.exit(1);
  }
  await closePostgres();
}
