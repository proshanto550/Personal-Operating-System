/**
 * Cursor pagination helpers.
 * Implementation deferred; only the contract is declared here.
 */
export interface PaginationInput {
  cursor?: string | undefined;
  limit?: number | undefined;
}

export interface PaginationResult {
  nextCursor: string | null;
  hasMore: boolean;
}

export const encodeCursor = (value: string): string => Buffer.from(value, 'utf8').toString('base64url');

export const decodeCursor = (cursor: string): string => {
  return Buffer.from(cursor, 'base64url').toString('utf8');
};
