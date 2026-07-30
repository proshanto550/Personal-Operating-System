import { useMutation } from '@tanstack/react-query';
import { logout } from './authApi';

/**
 * useLogout — encapsulates the sign-out flow.
 *
 * On success, the access/refresh tokens have been cleared locally and
 * the server's refresh token has been revoked. The caller is
 * responsible for navigating to `/login` (typically via `navigate`).
 */
export function useLogout() {
  return useMutation<void, Error, void>({
    mutationFn: logout,
  });
}
