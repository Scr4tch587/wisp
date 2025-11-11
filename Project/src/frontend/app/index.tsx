import { Redirect } from 'expo-router';

export default function Index() {
  // For now, always redirect to sign-in
  // TODO: Add auth check here - if logged in, redirect to /dashboard
  return <Redirect href="/sign-in" />;
}
