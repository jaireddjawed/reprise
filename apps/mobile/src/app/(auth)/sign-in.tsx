import { useSignIn } from '@clerk/expo';
import { Link } from 'expo-router';
import { useState } from 'react';

import { AuthScreen, GoogleButton } from '@/components/auth-form';
import { ThemedText } from '@/components/themed-text';
import { Button, Divider, ErrorText, Field } from '@/components/ui';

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
      <AuthScreen title="Check your email" subtitle={`We sent a code to ${emailAddress} to confirm this device.`}>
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
        <Button title="Send a new code" variant="ghost" onPress={() => signIn.mfa.sendEmailCode()} />
        <Button title="Start over" variant="ghost" onPress={() => signIn.reset()} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Welcome back"
      subtitle="Sign in to set your lineup."
      footer={
        <Link href="/sign-up" replace>
          <ThemedText type="small" themeColor="textSecondary">
            New here? <ThemedText type="link">Create an account</ThemedText>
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
        error={errors.fields.identifier?.message}
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="••••••••"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        error={errors.fields.password?.message}
      />
      {globalError ? <ErrorText>{globalError}</ErrorText> : null}
      <Button title="Sign in" loading={busy} disabled={!emailAddress || !password} onPress={submitPassword} />
    </AuthScreen>
  );
}
