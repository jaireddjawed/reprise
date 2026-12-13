import { UserService, type User } from '@reprise/api';
import { useEffect, useState } from 'react';

import { useApiClient } from '@/lib/api';

// Loads the signed-in user from the API. The API creates the user's record on
// their first call, so this also completes sign-up on the server.
export function useMe() {
  const users = useApiClient(UserService);
  const [user, setUser] = useState<User>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    users
      .getMe({})
      .then((response) => setUser(response.user))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Could not reach the API.'));
  }, [users]);

  return { user, error };
}

export function displayName(user: User | undefined) {
  return user?.name || user?.email?.split('@')[0] || 'Manager';
}

export function initials(user: User | undefined) {
  const parts = displayName(user).split(/\s+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}
