import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { API_PREFIX } from '@/config/constants';
import { errorHandler, notFoundHandler } from '@/shared/middleware';
import { requestIdMiddleware } from '@/shared/middleware/request-id';
import { logger } from '@/shared/logger';
import {
  buildAuthRouter,
  buildCodingRouter,
  buildFinanceRouter,
  buildGoalsRouter,
  buildTasksRouter,
  buildHabitsRouter,
  buildHealthRouter,
  buildInsightsRouter,
  buildIntegrationsRouter,
  buildNotesRouter,
  buildProjectsRouter,
  buildStudyRouter,
} from '@/modules';

/**
 * Composition root.
 * Mounts middleware, mounts routers, wires the error handler.
 * No listen() here — server.ts owns the HTTP lifecycle.
 */
export const buildApp = (): express.Express => {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security & parsing
  app.use(helmet());
  app.use(cors({
    origin: true,
    credentials: true,
  }));
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Observability
  app.use(requestIdMiddleware);
  app.use(pinoHttp({ logger }));

  // Liveness / readiness — public
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', uptime: process.uptime() });
  });

  // API v1 — versioned, /api/v1/*
  const apiV1 = express.Router();
  apiV1.use('/auth', buildAuthRouter()); // /auth/* (public + protected) — M0 implemented
  apiV1.use('/integrations', buildIntegrationsRouter());

  // Stubbed modules — only mounted when their build*Router() does not throw.
  // Each module is a separate M1+ milestone; failing silently here lets the
  // server boot and serve auth + health while those modules are still TODO.
  const optionalModules: ReadonlyArray<readonly [string, () => express.Router]> = [
    ['/goals',    buildGoalsRouter],
    ['/tasks',    buildTasksRouter],
    ['/habits',   buildHabitsRouter],
    ['/study',    buildStudyRouter],
    ['/coding',   buildCodingRouter],
    ['/finance',  buildFinanceRouter],
    ['/notes',    buildNotesRouter],
    ['/projects', buildProjectsRouter],
    ['/health',   buildHealthRouter],
    ['/insights', buildInsightsRouter],
  ];
  for (const [path, build] of optionalModules) {
    try {
      apiV1.use(path, build());
    } catch (err) {
      logger.warn({ path, err }, 'Optional module not mounted (still TODO)');
    }
  }
  app.use(API_PREFIX, apiV1);

  // 404 + error handlers — last
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};