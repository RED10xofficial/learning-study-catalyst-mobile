import { Redirect } from 'expo-router';
import { ROUTES } from '@/lib/routes';
import { useAuthStore } from '@/stores/auth';

export default function Index() {
  const isAuthenticated = !!useAuthStore((s) => s.accessToken);
  return <Redirect href={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.LOGIN} />;
}
