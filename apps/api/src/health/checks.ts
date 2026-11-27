import { pool } from '../db/postgres.js';
import { getMongoDb } from '../db/mongo.js';
import { withTimeout } from '../lib/with-timeout.js';

const CHECK_TIMEOUT_MS = 2_000;

export interface CheckResult {
  name: string;
  status: 'up' | 'down';
  durationMs: number;
  error?: string;
}

/**
 * Runs one dependency check and turns any outcome into a CheckResult.
 * A check never throws.
 */
async function runCheck(name: string, probe: () => Promise<unknown>): Promise<CheckResult> {
  const startedAt = process.hrtime.bigint();
  const elapsed = (): number =>
    Math.round((Number(process.hrtime.bigint() - startedAt) / 1e6) * 100) / 100;

  try {
    await withTimeout(probe(), CHECK_TIMEOUT_MS, name);
    return { name, status: 'up', durationMs: elapsed() };
  } catch (error) {
    return {
      name,
      status: 'down',
      durationMs: elapsed(),
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export const checkPostgres = (): Promise<CheckResult> =>
  runCheck('postgres', () => pool.query('select 1'));

export const checkMongo = (): Promise<CheckResult> =>
  runCheck('mongodb', () => getMongoDb().command({ ping: 1 }));
