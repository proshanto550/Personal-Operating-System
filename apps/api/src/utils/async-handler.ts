import type { NextFunction, Request, Response } from 'express';

/**
 * Wraps an async route handler so rejected promises propagate to Express error middleware.
 * Implementation will be applied once controllers land.
 */
export type AsyncHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<unknown>;

export const asyncHandler = (handler: AsyncHandler) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};