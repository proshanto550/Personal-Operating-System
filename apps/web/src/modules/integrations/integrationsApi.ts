import { apiDelete, apiGet, apiPost } from '@/lib/http';

export type IntegrationProvider =
  | 'google'
  | 'github'
  | 'apple'
  | 'microsoft'
  | 'notion'
  | 'linear';

export type IntegrationItem = {
  id: IntegrationProvider;
  name: string;
  description: string;
  connected: boolean;
  connectedAt: string | null;
};

export async function listIntegrations(): Promise<IntegrationItem[]> {
  const data = await apiGet<{ items: IntegrationItem[] }>('/integrations');
  return data.items;
}

export async function connectIntegration(
  provider: IntegrationProvider,
): Promise<IntegrationItem> {
  return apiPost<IntegrationItem>(`/integrations/${provider}/connect`);
}

export async function disconnectIntegration(
  provider: IntegrationProvider,
): Promise<IntegrationItem> {
  return apiDelete<IntegrationItem>(`/integrations/${provider}`);
}
