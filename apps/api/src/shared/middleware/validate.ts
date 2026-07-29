import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '@shared/errors';

/**
 * Generic Zod validator factory. Produces a middleware that parses a request
 * slice (body / params / query) against a Zod schema; failures throw
 * ValidationError which the errorHandler maps to a 400 RFC 7807 response.
 */
type Source = 'body' | 'params' | 'query';

export const validate = <T>(schema: ZodSchema<T>, source: Source = 'body') =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const data = req[source];
    const result = schema.safeParse(data);
    if (!result.success) {
      return next(
        new ValidationError('Request validation failed', result.error.flatten()),
      );
    }
    // Replace the source with parsed (and possibly coerced/transformed) data.
    (req as unknown as Record<Source, unknown>)[source] = result.data;
    next();
  };