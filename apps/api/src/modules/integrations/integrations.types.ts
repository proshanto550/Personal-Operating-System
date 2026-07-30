export type IntegrationProvider =
  | 'google'
  | 'github'
  | 'apple'
  | 'microsoft'
  | 'notion'
  | 'linear';

export type IntegrationSummary = {
  id: IntegrationProvider;
  name: string;
  description: string;
  connected: boolean;
  connectedAt: string | null;
};
