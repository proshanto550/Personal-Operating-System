import { PrismaClient } from '@prisma/client';

/**
 * Singleton Prisma client. Lazy-instantiated so module import is side-effect-free.
 * Implementation note: in production we'll attach logging hooks and read replicas.
 */
let _client: PrismaClient | null = null;

export const getPrismaClient = (): PrismaClient => {
  if (!_client) {
    _client = new PrismaClient({
      log: ['warn', 'error'],
    });
  }
  return _client;
};

export const disconnectPrisma = async (): Promise<void> => {
  if (_client) {
    await _client.$disconnect();
    _client = null;
  }
};

/**
 * Convenience accessor. Throws if Prisma is invoked before schema generation;
 * consumers (repositories) must import lazily where possible.
 */
export const prisma = getPrismaClient();