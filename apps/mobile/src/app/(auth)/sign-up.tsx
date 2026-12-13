import { useSignUp } from '@clerk/expo';
import { Link } from 'expo-router';
import { useState } from 'react';

import { AuthScreen, Button, ErrorText, Field, GoogleButton } from '@/components/auth-form';
import { ThemedText } from '@/components/themed-text';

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
      <AuthScreen title="Verify your email">
        <ThemedText themeColor="textSecondary">We sent a code to {emailAddress}.</ThemedText>
        <Field
          label="Code"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          error={errors.fields.code?.message}
        />
        {globalError ? <ErrorText>{globalError}</ErrorText> : null}
        <Button title="Verify" loading={busy} disabled={!code} onPress={submitCode} />
        <Button
          title="Send a new code"
          variant="secondary"
          onPress={() => signUp.verifications.sendEmailCode()}
        />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Create account">
      <GoogleButton />
      <Field
        label="Email"
        value={emailAddress}
        onChangeText={setEmailAddress}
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
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        error={errors.fields.password?.message}
      />
      {globalError ? <ErrorText>{globalError}</ErrorText> : null}
      <Button
        title="Sign up"
        loading={busy}
        disabled={!emailAddress || !password}
        onPress={submitDetails}
      />
      <Link href="/sign-in" replace>
        <ThemedText type="linkPrimary">Already have an account? Sign in</ThemedText>
      </Link>
    </AuthScreen>
  );
}
