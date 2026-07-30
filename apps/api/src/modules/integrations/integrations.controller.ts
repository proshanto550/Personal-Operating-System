import type { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { ok } from '@/utils/http';
import { ValidationError } from '@/shared/errors';
import type { AuthUser } from '@/types/auth-context';
import type { IntegrationsService } from './integrations.service';
import { IntegrationProviderSchema } from './integrations.schema';

export const createIntegrationsController = (service: IntegrationsService) => {
  const requireUser = (req: Request): AuthUser => {
    if (!req.user) throw new Error('Authenticated user required');
    return req.user;
  };

  const parseProvider = (raw: string) => {
    const parsed = IntegrationProviderSchema.safeParse(raw);
    if (!parsed.success) throw new ValidationError('Invalid integration provider');
    return parsed.data;
  };

  return {
    list: asyncHandler(async (req: Request, res: Response) => {
      const user = requireUser(req);
      return ok(res, { items: service.list(user.id) });
    }),

    connect: asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const user = requireUser(req);
      const provider = parseProvider(req.params.provider ?? '');
      const item = service.connect(user.id, provider);
      return ok(res, item);
    }),

    disconnect: asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
      const user = requireUser(req);
      const provider = parseProvider(req.params.provider ?? '');
      const item = service.disconnect(user.id, provider);
      return ok(res, item);
    }),
  };
};
