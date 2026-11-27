import { APP_NAME } from '@firstrow/shared';
import { isProduction } from '../config/env.js';
import { isShuttingDown } from '../lib/lifecycle.js';
import { checkMongo, checkPostgres, type CheckResult } from './checks.js';

export type HealthStatus = 'ok' | 'down';

export interface HealthReport {
  status: HealthStatus;
  app: string;
  uptimeSeconds: number;
  timestamp: string;
  shuttingDown: boolean;
  checks: CheckResult[];
}

const CRITICAL_CHECKS = [checkPostgres, checkMongo];

export async function getHealthReport(): Promise<HealthReport> {
  const settled = await Promise.allSettled(CRITICAL_CHECKS.map((check) => check()));

  const checks: CheckResult[] = settled.map((result, index) =>
    result.status === 'fulfilled'
      ? result.value
      : {
          name: CRITICAL_CHECKS[index]?.name ?? 'unknown',
          status: 'down',
          durationMs: 0,
          error: 'check threw unexpectedly',
        },
  );

  const allUp = checks.every((check) => check.status === 'up');

  return {
    status: allUp && !isShuttingDown() ? 'ok' : 'down',
    app: APP_NAME,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    shuttingDown: isShuttingDown(),
    checks: isProduction ? checks.map(({ error: _error, ...rest }) => rest) : checks,
  };
}
