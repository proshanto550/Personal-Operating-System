import http from 'http';
import { env } from '@/config/env';
import { logger } from '@/shared/logger';
import { disconnectPrisma } from '@/shared/db';
import { disconnectRedis } from '@/shared/redis';
import { closeAllQueues } from '@/shared/queue';
import { buildApp } from './app';

/**
 * Process entrypoint. Boots the HTTP listener and wires
 * graceful shutdown for SIGINT / SIGTERM.
 */

const app = buildApp();
const server = http.createServer(app);

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'API listening');
});

const shutdown = async (signal: string): Promise<void> => {
  logger.info({ signal }, 'Shutdown signal received');

  // Stop accepting new connections.
  server.close((err) => {
    if (err) logger.error({ err }, 'Error closing HTTP server');
  });

  try {
    await Promise.allSettled([
      closeAllQueues(),
      disconnectRedis(),
      disconnectPrisma(),
    ]);
  } catch (err) {
    logger.error({ err }, 'Error during shutdown');
  } finally {
    process.exit(0);
  }
};

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});
process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, 'Unhandled promise rejection');
});
process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'Uncaught exception — exiting');
  process.exit(1);
});