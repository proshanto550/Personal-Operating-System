import { QueryClient } from '@tanstack/react-query';

/**
 * Global React Query client. Defaults match sensible SaaS patterns:
 *   - staleTime 30s so most navigations don't refetch immediately.
 *   - retry 1x for 5xx and network errors; never retry on 4xx.
 *   - refetchOnWindowFocus off — module pages opt in explicitly when
 *     freshness matters (e.g. dashboards).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: (failureCount, error) => {
        // Don't retry on client errors. ApiError.status is 0 for network failures.
        const status =
          'status' in (error as { status?: number })
            ? (error as { status?: number }).status
            : undefined;
        if (typeof status === 'number' && status >= 400 && status < 500) {
          return false;
        }
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});
