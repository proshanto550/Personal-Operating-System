import type { NextFunction, Request, Response } from 'express';
import { AppError, InternalError } from '@shared/errors';
import { logger } from '@shared/logger';
import type { ErrorEnvelope } from '@utils/http';

/**
 * Centralized error handler. Maps `AppError` to RFC 7807 responses.
 * Unknown errors are logged and returned as generic 500s.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const requestId = req.requestId;
  const errorBody: ErrorEnvelope['error'] = (() => {
    if (err instanceof AppError) {
      return {
        type: `https://api.personalos.app/errors/${err.code.toLowerCase()}`,
        title: err.name,
        status: err.status,
        detail: err.message,
        instance: req.originalUrl,
        code: err.code,
        errors: err.details as unknown[] | undefined,
      };
    }
    logger.error({ err, requestId }, 'Unhandled error');
    const fallback = new InternalError();
    return {
      type: 'https://api.personalos.app/errors/internal',
      title: fallback.name,
      status: fallback.status,
      detail: fallback.message,
      instance: req.originalUrl,
      code: fallback.code,
    };
  })();

  res.status(errorBody.status).json({
    data: null,
    meta: null,
    error: errorBody,
  });
};

/**
 * Catch-all for unmatched routes. Mounted last.
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    data: null,
    meta: null,
    error: {
      type: 'https://api.personalos.app/errors/not-found',
      title: 'Not Found',
      status: 404,
      detail: `No route for ${req.method} ${req.originalUrl}`,
      instance: req.originalUrl,
      code: 'NOT_FOUND',
    },
  });
};