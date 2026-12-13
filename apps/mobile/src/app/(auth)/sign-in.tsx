import { useSignIn } from '@clerk/expo';
import { Link } from 'expo-router';
import { useState } from 'react';

import { AuthScreen, Button, ErrorText, Field, GoogleButton } from '@/components/auth-form';
import { ThemedText } from '@/components/themed-text';

export default function SignInScreen() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string>();
  const busy = fetchStatus === 'fetching';

  async function submitPassword() {
    setMessage(undefined);
    const { error } = await signIn.password({ emailAddress, password });
    if (error) return;

    if (signIn.status === 'complete') {
      await signIn.finalize();
    } else if (signIn.status === 'needs_client_trust') {
      // Clerk's Device Trust asks for an emailed code on a new device.
      await signIn.mfa.sendEmailCode();
    } else {
      setMessage('This account needs a sign-in step the app does not support yet.');
    }
  }

  async function submitCode() {
    const { error } = await signIn.mfa.verifyEmailCode({ code });
    if (!error && signIn.status === 'complete') {
      await signIn.finalize();
    }
  }

  const globalError = errors.global?.[0]?.message ?? message;

  if (signIn.status === 'needs_client_trust') {
    return (
      <AuthScreen title="Check your email">
        <ThemedText themeColor="textSecondary">
          We sent a code to {emailAddress} to confirm this device.
        </ThemedText>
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
        <Button title="Send a new code" variant="secondary" onPress={() => signIn.mfa.sendEmailCode()} />
        <Button title="Start over" variant="secondary" onPress={() => signIn.reset()} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Sign in">
      <GoogleButton />
      <Field
        label="Email"
        value={emailAddress}
        onChangeText={setEmailAddress}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        error={errors.fields.identifier?.message}
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        error={errors.fields.password?.message}
      />
      {globalError ? <ErrorText>{globalError}</ErrorText> : null}
      <Button
        title="Sign in"
        loading={busy}
        disabled={!emailAddress || !password}
        onPress={submitPassword}
      />
      <Link href="/sign-up" replace>
        <ThemedText type="linkPrimary">Don&apos;t have an account? Sign up</ThemedText>
      </Link>
    </AuthScreen>
  );
}
