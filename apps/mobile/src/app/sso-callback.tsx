import { Redirect } from 'expo-router';

// Google sign-in returns to this deep link. The browser session usually
// captures it first, but if the app receives it, send the user home.
export default function SSOCallback() {
  return <Redirect href="/" />;
}
