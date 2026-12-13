import { timestampDate } from '@bufbuild/protobuf/wkt';
import { useAuth } from '@clerk/expo';
import Constants from 'expo-constants';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, ErrorText, Label } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { displayName, initials, useMe } from '@/hooks/use-me';

export default function AccountScreen() {
  const { user, error } = useMe();
  const { signOut } = useAuth();
  const memberSince = user?.createdAt
    ? timestampDate(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : '—';

  return (
    <Screen>
      <ThemedText type="title">Account</ThemedText>

      <Card>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <ThemedText type="heading" themeColor="onAccent">
              {user ? initials(user) : '··'}
            </ThemedText>
          </View>
          <View style={styles.profileText}>
            <ThemedText type="heading">{user ? displayName(user) : 'Loading…'}</ThemedText>
            {user?.email ? (
              <ThemedText type="small" themeColor="textSecondary">
                {user.email}
              </ThemedText>
            ) : null}
          </View>
        </View>
        {error ? <ErrorText>{error}</ErrorText> : null}
      </Card>

      <Card style={styles.rows}>
        <Row label="Member since" value={memberSince} />
        <View style={styles.rule} />
        <Row label="Leagues" value="0" />
        <View style={styles.rule} />
        <Row label="Version" value={Constants.expoConfig?.version ?? '—'} />
      </Card>

      <Button title="Sign out" variant="secondary" onPress={() => signOut()} />
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Label>{label}</Label>
      <ThemedText type="bodyStrong">{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: Radius.medium,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
    gap: Spacing.half,
  },
  rows: {
    gap: 0,
    paddingVertical: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
});
