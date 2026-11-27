import type { Server } from 'node:http';
import { logger } from './logger.js';
import { env } from '../config/env.js';
import { beginShutdown } from './lifecycle.js';

const SHUTDOWN_TIMEOUT_MS = 10_000;

/**
 * Turns a kill signal into an orderly stop.
 * 1. stop accepting new connections
 * 2. let requests already in flight finish
 * 3. close the database pools
 * 4. exit 0
 */
export function installGracefulShutdown(server: Server, closeResources: () => Promise<void>): void {
  const shutdown = (signal: NodeJS.Signals): void => {
    if (!beginShutdown()) {
      logger.warn({ signal }, 'already shutting down');
      return;
    }
    logger.info({ signal, drainMs: env.SHUTDOWN_DRAIN_MS }, 'shutdown started');

    const forceExit = setTimeout(() => {
      logger.fatal({ timeoutMs: SHUTDOWN_TIMEOUT_MS }, 'shutdown timed out, forcing exit');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);

    forceExit.unref();

    void (async () => {
      try {
        if (env.SHUTDOWN_DRAIN_MS > 0) {
          await new Promise((resolve) => setTimeout(resolve, env.SHUTDOWN_DRAIN_MS));
          logger.info('drain window elapsed, closing the server');
        }
        await new Promise<void>((resolve, reject) => {
          server.close((error) => {
            if (error && (error as NodeJS.ErrnoException).code !== 'ERR_SERVER_NOT_RUNNING') {
              reject(error);
              return;
            }
            resolve();
          });
          server.closeIdleConnections();
        });
        logger.info('http server closed');

        await closeResources();

        clearTimeout(forceExit);
        logger.info('shutdown complete');
      } catch (error) {
        logger.fatal({ err: error }, 'shutdown failed');
        process.exit(1);
      }
    })();
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
