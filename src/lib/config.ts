import Constants from 'expo-constants';

export const API_BASE_URL =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ??
  process.env.EXPO_PUBLIC_API_BASE_URL ??
  'http://localhost:8787';

export const R2_PUBLIC_URL =
  (Constants.expoConfig?.extra?.r2PublicUrl as string | undefined) ??
  process.env.EXPO_PUBLIC_R2_PUBLIC_URL ??
  '';

/** Pingram environment Client ID (not the API/public key). See mobile/README.md → Push notifications. */
export const PINGRAM_CLIENT_ID =
  (Constants.expoConfig?.extra?.pingramClientId as string | undefined) ??
  process.env.EXPO_PUBLIC_PINGRAM_CLIENT_ID ??
  '';

/** Pingram region — must match backend (`api.eu.pingram.io` → `eu`). */
export const PINGRAM_REGION =
  ((Constants.expoConfig?.extra?.pingramRegion as string | undefined) ??
    process.env.EXPO_PUBLIC_PINGRAM_REGION ??
    'eu') as 'us' | 'eu' | 'ca';
