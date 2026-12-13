import { useSignUp } from '@clerk/expo';
import { Link } from 'expo-router';
import { useState } from 'react';

import { AuthScreen, GoogleButton } from '@/components/auth-form';
import { ThemedText } from '@/components/themed-text';
import { Button, Divider, ErrorText, Field } from '@/components/ui';

export default function SignUpScreen() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const busy = fetchStatus === 'fetching';

  async function submitDetails() {
    const { error } = await signUp.password({ emailAddress, password });
    if (error) return;

    await signUp.verifications.sendEmailCode();
  }

  async function submitCode() {
    const { error } = await signUp.verifications.verifyEmailCode({ code });
    if (!error && signUp.status === 'complete') {
      await signUp.finalize();
    }
  }

  const globalError = errors.global?.[0]?.message;
  const awaitingCode =
    signUp.status === 'missing_requirements' &&
    signUp.unverifiedFields.includes('email_address') &&
    signUp.missingFields.length === 0;

  if (awaitingCode) {
    return (
      <AuthScreen title="Verify your email" subtitle={`We sent a code to ${emailAddress}.`}>
        <Field
          label="Code"
          value={code}
          onChangeText={setCode}
          placeholder="000000"
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          error={errors.fields.code?.message}
        />
        {globalError ? <ErrorText>{globalError}</ErrorText> : null}
        <Button title="Verify" loading={busy} disabled={!code} onPress={submitCode} />
        <Button title="Send a new code" variant="ghost" onPress={() => signUp.verifications.sendEmailCode()} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Join the league"
      subtitle="Draft a roster. Talk trash. Win the spring."
      footer={
        <Link href="/sign-in" replace>
          <ThemedText type="small" themeColor="textSecondary">
            Have an account? <ThemedText type="link">Sign in</ThemedText>
          </ThemedText>
        </Link>
      }>
      <GoogleButton />
      <Divider label="or" />
      <Field
        label="Email"
        value={emailAddress}
        onChangeText={setEmailAddress}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        error={errors.fields.emailAddress?.message}
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="8+ characters"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        error={errors.fields.password?.message}
      />
      {globalError ? <ErrorText>{globalError}</ErrorText> : null}
      <Button title="Create account" loading={busy} disabled={!emailAddress || !password} onPress={submitDetails} />
    </AuthScreen>
  );
}
