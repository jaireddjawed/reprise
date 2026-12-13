import { useAuth } from '@clerk/expo';
import { UserService, type User } from '@reprise/api';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button, ErrorText } from '@/components/auth-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useApiClient } from '@/lib/api';

export function AccountCard() {
  const users = useApiClient(UserService);
  const { signOut } = useAuth();
  const [user, setUser] = useState<User>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    users
      .getMe({})
      .then((response) => setUser(response.user))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Could not reach the API.'));
  }, [users]);

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      {user ? (
        <ThemedText type="small">
          Signed in as {user.name || user.email || 'your account'}
        </ThemedText>
      ) : error ? (
        <ErrorText>{error}</ErrorText>
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          Loading your account…
        </ThemedText>
      )}
      <Button title="Sign out" variant="secondary" onPress={() => signOut()} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two,
    alignSelf: 'stretch',
    padding: Spacing.three,
    borderRadius: Spacing.four,
  },
});
