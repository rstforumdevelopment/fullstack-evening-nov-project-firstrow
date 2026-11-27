import { Router, type RequestHandler } from 'express';
import { APP_NAME } from '@firstrow/shared';
import { getHealthReport, type HealthReport } from '../health/health.service.js';

interface LivenessResponse {
  status: 'alive';
  app: string;
  uptimeSeconds: number;
}

/**
 * LIVENESS - "is this process still working?"
 */
const getLiveness: RequestHandler<Record<string, never>, LivenessResponse> = (_req, res) => {
  res.json({ status: 'alive', app: APP_NAME, uptimeSeconds: Math.round(process.uptime()) });
};

/**
 * READINESS - "should traffic be send to me right now?"
 */
const getReadiness: RequestHandler<Record<string, never>, HealthReport> = async (_req, res) => {
  const report = await getHealthReport();
  res.status(report.status == 'ok' ? 200 : 503).json(report);
};

const getHealth: RequestHandler<Record<string, never>, HealthReport> = async (_req, res) => {
  const report = await getHealthReport();
  res.status(report.status == 'ok' ? 200 : 503).json(report);
};

export const healthRouter: Router = Router();

healthRouter.get('/live', getLiveness);
healthRouter.get('/ready', getReadiness);
healthRouter.get('/', getHealth);
