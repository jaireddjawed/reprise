import { Alert, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, Chip, Label, Wordmark } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { displayName, useMe } from '@/hooks/use-me';

const steps = [
  { title: 'Draft', body: 'Build a roster from UFL players with your league.' },
  { title: 'Set your lineup', body: 'Pick starters each week before kickoff.' },
  { title: 'Score', body: 'Points come from real UFL box scores.' },
];

function comingSoon() {
  Alert.alert('Coming soon', 'Leagues are next on the roadmap.');
}

export default function LeaguesScreen() {
  const { user } = useMe();

  return (
    <Screen>
      <View style={styles.header}>
        <Wordmark size="title" />
        <Chip tone="accent">UFL</Chip>
      </View>

      <View style={styles.greeting}>
        <Label>Welcome, {displayName(user)}</Label>
        <ThemedText type="title">Your leagues</ThemedText>
      </View>

      <Card>
        <View style={styles.emptyCount}>
          <ThemedText type="stat" themeColor="textMuted">
            00
          </ThemedText>
          <Label>Active leagues</Label>
        </View>
        <ThemedText themeColor="textSecondary">
          Start a league with friends, or join one with an invite code.
        </ThemedText>
        <View style={styles.actions}>
          <Button title="Create league" onPress={comingSoon} />
          <Button title="Join with code" variant="secondary" onPress={comingSoon} />
        </View>
      </Card>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Label>Matchup</Label>
          <Chip>Preview</Chip>
        </View>
        <Card style={styles.matchup}>
          <MatchupRow team="Your team" manager={displayName(user)} score="0.00" leading />
          <View style={styles.probability}>
            <View style={[styles.probabilityFill, { flex: 1 }]} />
            <View style={[styles.probabilityRest, { flex: 1 }]} />
          </View>
          <MatchupRow team="Opponent" manager="TBD" score="0.00" />
        </Card>
      </View>

      <View style={styles.section}>
        <Label>How it works</Label>
        <Card>
          {steps.map((step, index) => (
            <View key={step.title} style={styles.step}>
              <ThemedText type="bodyStrong" themeColor="accent">
                {String(index + 1).padStart(2, '0')}
              </ThemedText>
              <View style={styles.stepText}>
                <ThemedText type="bodyStrong">{step.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {step.body}
                </ThemedText>
              </View>
            </View>
          ))}
        </Card>
      </View>
    </Screen>
  );
}

function MatchupRow({
  team,
  manager,
  score,
  leading,
}: {
  team: string;
  manager: string;
  score: string;
  leading?: boolean;
}) {
  return (
    <View style={styles.matchupRow}>
      <View style={[styles.teamBadge, leading && styles.teamBadgeLeading]}>
        <ThemedText type="label" themeColor={leading ? 'onAccent' : 'textSecondary'}>
          {team.slice(0, 2)}
        </ThemedText>
      </View>
      <View style={styles.teamText}>
        <ThemedText type="bodyStrong">{team}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {manager}
        </ThemedText>
      </View>
      <ThemedText type="stat" themeColor={leading ? 'text' : 'textSecondary'}>
        {score}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    gap: Spacing.one,
  },
  emptyCount: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  actions: {
    gap: Spacing.two,
  },
  section: {
    gap: Spacing.two,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  matchup: {
    gap: Spacing.three,
  },
  matchupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  teamBadge: {
    width: 40,
    height: 40,
    borderRadius: Radius.medium,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamBadgeLeading: {
    backgroundColor: Colors.accent,
  },
  teamText: {
    flex: 1,
  },
  probability: {
    flexDirection: 'row',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    gap: 2,
  },
  probabilityFill: {
    backgroundColor: Colors.accent,
  },
  probabilityRest: {
    backgroundColor: Colors.surfaceRaised,
  },
  step: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  stepText: {
    flex: 1,
    gap: Spacing.half,
  },
});
