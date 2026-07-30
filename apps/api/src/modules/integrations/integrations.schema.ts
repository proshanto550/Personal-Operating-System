import { z } from 'zod';

export const IntegrationProviderSchema = z.enum([
  'google',
  'github',
  'apple',
  'microsoft',
  'notion',
  'linear',
]);

export type IntegrationProviderDto = z.infer<typeof IntegrationProviderSchema>;
