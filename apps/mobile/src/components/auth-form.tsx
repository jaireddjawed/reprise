import { useSSO } from '@clerk/expo/experimental';
import * as WebBrowser from 'expo-web-browser';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Button, Chip, ErrorText, Wordmark } from '@/components/ui';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

WebBrowser.maybeCompleteAuthSession();

export function AuthScreen({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Wordmark />
            <View style={styles.tagline}>
              <Chip tone="accent">UFL</Chip>
              <ThemedText type="small" themeColor="textSecondary">
                Alt fantasy football.
              </ThemedText>
            </View>
          </View>

          <View style={styles.heading}>
            <ThemedText type="title">{title}</ThemedText>
            {subtitle ? <ThemedText themeColor="textSecondary">{subtitle}</ThemedText> : null}
          </View>

          <View style={styles.form}>{children}</View>

          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function GoogleButton() {
  const { startSSOFlow } = useSSO();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function signInWithGoogle() {
    setLoading(true);
    setError(undefined);
    try {
      // On success Clerk activates the session, and the root layout's guard
      // moves the user into the app.
      const { createdSessionId, authSessionResult } = await startSSOFlow({ strategy: 'oauth_google' });
      if (!createdSessionId && authSessionResult?.type === 'success') {
        setError('Google sign-in needs more details. Try email instead.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.google}>
      <Button title="Continue with Google" variant="secondary" loading={loading} onPress={signInWithGoogle} />
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flexGrow: 1,
    gap: Spacing.five,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: Spacing.four,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  brand: {
    gap: Spacing.three,
  },
  tagline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  heading: {
    gap: Spacing.one,
  },
  form: {
    gap: Spacing.three,
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  google: {
    gap: Spacing.two,
  },
});
