import type { IntegrationProvider, IntegrationSummary } from './integrations.types';

const CATALOG: ReadonlyArray<Omit<IntegrationSummary, 'connected' | 'connectedAt'>> = [
  {
    id: 'google',
    name: 'Google',
    description: 'Calendar sync and faster sign-in.',
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Import repositories and coding activity.',
  },
  {
    id: 'apple',
    name: 'Apple',
    description: 'Sign in with Apple ID.',
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    description: 'Work account and Outlook calendar.',
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Two-way sync with Notion databases.',
  },
  {
    id: 'linear',
    name: 'Linear',
    description: 'Import issues and project updates.',
  },
];

/** Dev stub — persisted in memory until M7 integrations land. */
const connected = new Map<string, Map<IntegrationProvider, Date>>();

export interface IntegrationsService {
  list(userId: string): IntegrationSummary[];
  connect(userId: string, provider: IntegrationProvider): IntegrationSummary;
  disconnect(userId: string, provider: IntegrationProvider): IntegrationSummary;
}

export const createIntegrationsService = (): IntegrationsService => {
  const getUserMap = (userId: string) => {
    if (!connected.has(userId)) connected.set(userId, new Map());
    return connected.get(userId)!;
  };

  const toSummary = (
    userId: string,
    item: (typeof CATALOG)[number],
  ): IntegrationSummary => {
    const at = getUserMap(userId).get(item.id);
    return {
      ...item,
      connected: Boolean(at),
      connectedAt: at ? at.toISOString() : null,
    };
  };

  return {
    list(userId) {
      return CATALOG.map((item) => toSummary(userId, item));
    },

    connect(userId, provider) {
      const item = CATALOG.find((p) => p.id === provider);
      if (!item) throw new Error('Unknown provider');
      getUserMap(userId).set(provider, new Date());
      return toSummary(userId, item);
    },

    disconnect(userId, provider) {
      const item = CATALOG.find((p) => p.id === provider);
      if (!item) throw new Error('Unknown provider');
      getUserMap(userId).delete(provider);
      return toSummary(userId, item);
    },
  };
};
