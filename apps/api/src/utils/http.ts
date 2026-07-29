import type { Response } from 'express';

/**
 * Response envelope helpers.
 * Single-shape JSON wrapper for all successful responses.
 */
export interface ResponseMeta {
  requestId: string;
  pagination?: {
    nextCursor: string | null;
    hasMore: boolean;
  };
}

export interface Envelope<T> {
  data: T | null;
  meta: ResponseMeta | null;
  error: null;
}

export interface ErrorBody {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code?: string;
  errors?: unknown[];
}

export interface ErrorEnvelope {
  data: null;
  meta: null;
  error: ErrorBody | null;
}

export const ok = <T>(res: Response, data: T, meta?: ResponseMeta): Response => {
  return res.status(200).json({ data, meta: meta ?? null, error: null });
};

export const created = <T>(res: Response, data: T, meta?: ResponseMeta): Response => {
  return res.status(201).json({ data, meta: meta ?? null, error: null });
};

export const accepted = <T>(res: Response, data: T, meta?: ResponseMeta): Response => {
  return res.status(202).json({ data, meta: meta ?? null, error: null });
};

export const noContent = (res: Response): Response => {
  return res.status(204).send();
};