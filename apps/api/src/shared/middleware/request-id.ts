import type { NextFunction, Request, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { REQUEST_ID_HEADER } from '@config/constants';

/**
 * Attach a request id to every incoming request (header or generated) and echo it back.
 */
export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const incoming = req.header(REQUEST_ID_HEADER);
  const id = incoming && incoming.length > 0 ? incoming : uuid();
  req.requestId = id;
  res.setHeader(REQUEST_ID_HEADER, id);
  next();
};