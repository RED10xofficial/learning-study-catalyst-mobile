import type { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'The Study Catalyst',
  slug: 'study-catalyst',
  version: '1.0.0',
  scheme: 'study-catalyst',
  userInterfaceStyle: 'automatic',
  icon: './assets/images/appstore.png',
  plugins: [
    ...(config.plugins ?? []),
    './plugins/withPingramAndroidPush',
    'expo-router',
    'expo-secure-store',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#FFFFFF',
        image: './assets/images/splash-logo.png',
        imageWidth: 200,
        resizeMode: 'contain',
        ios: {
          backgroundColor: '#FFFFFF',
        },
        android: {
          backgroundColor: '#FFFFFF',
        },
      },
    ],
  ],
  ios: {
    ...config.ios,
    icon: './assets/images/appstore.png',
    bundleIdentifier: 'com.studycatalyst.app',
    supportsTablet: true,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  androidStatusBar: {
    backgroundColor: '#EEF4FF',
    barStyle: 'dark-content',
    translucent: true,
  },
  android: {
    ...config.android,
    package: 'com.studycatalyst.app',
    /** Required for FCM / Pingram push — download from Firebase Console (see mobile/README.md). */
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
    icon: './assets/images/playstore.png',
    adaptiveIcon: {
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      backgroundColor: '#081020',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
  },
  web: {
    ...config.web,
    favicon: './assets/images/favicon.png',
  },
  extra: {
    ...config.extra,
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8787',
    r2PublicUrl: process.env.EXPO_PUBLIC_R2_PUBLIC_URL ?? '',
    pingramClientId: process.env.EXPO_PUBLIC_PINGRAM_CLIENT_ID ?? '',
    pingramRegion: process.env.EXPO_PUBLIC_PINGRAM_REGION ?? 'eu',
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
