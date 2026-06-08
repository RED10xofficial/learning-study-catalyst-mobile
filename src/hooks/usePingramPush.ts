import NotificationAPI, { Events, getEventEmitter } from '@notificationapi/react-native';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { NativeModules } from 'react-native';
import { PINGRAM_CLIENT_ID, PINGRAM_REGION } from '@/lib/config';
import { notificationDetailHref } from '@/lib/routes';
import { useNotificationUnreadStore } from '@/stores/notification-unread';
import { useAuthStore } from '@/stores/auth';

function readNotificationId(data: Record<string, unknown> | undefined): string | null {
  if (!data) return null;
  const direct = data.notificationId;
  if (typeof direct === 'string' && direct) return direct;
  const parameters = data.parameters;
  if (parameters && typeof parameters === 'object' && !Array.isArray(parameters)) {
    const nested = (parameters as Record<string, unknown>).notificationId;
    if (typeof nested === 'string' && nested) return nested;
  }
  return null;
}

function isPingramNativeAvailable(): boolean {
  return !!NativeModules.NotificationApiReactNativeSdk;
}

export function usePingramPush() {
  const router = useRouter();
  const userId = useAuthStore((s) => s.user?.id);
  const isAuthenticated = useAuthStore((s) => !!s.accessToken);
  const refreshUnreadCount = useNotificationUnreadStore((s) => s.refreshUnreadCount);
  const setupUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !userId || !PINGRAM_CLIENT_ID || !isPingramNativeAvailable()) return;

    let cancelled = false;

    (async () => {
      if (setupUserRef.current === userId) return;
      try {
        await NotificationAPI.setup({
          clientId: PINGRAM_CLIENT_ID,
          userId,
          autoRequestPermission: true,
          region: PINGRAM_REGION,
        });
        if (!cancelled) setupUserRef.current = userId;
      } catch {
        /* simulator, permissions denied, or missing native build */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, userId]);

  useEffect(() => {
    if (!isAuthenticated) {
      setupUserRef.current = null;
      return;
    }

    if (!isPingramNativeAvailable()) return;

    // getEventEmitter() throws when the native module is absent (Expo Go / missing
    // MainApplication.kt init). Guard so the rest of the app is unaffected.
    let receivedListener: { remove(): void } | null = null;
    let clickListener: { remove(): void } | null = null;

    try {
      const emitter = getEventEmitter();

      receivedListener = emitter.addListener(Events.NOTIFICATION_RECEIVED, () => {
        void refreshUnreadCount();
      });

      clickListener = emitter.addListener(Events.NOTIFICATION_ON_CLICK, (notification) => {
        const notificationId = readNotificationId(notification.data as Record<string, unknown>);
        if (notificationId) {
          router.push(notificationDetailHref(notificationId));
        }
        void refreshUnreadCount();
      });
    } catch {
      /* native push module unavailable — Expo Go or missing MainApplication init */
    }

    return () => {
      receivedListener?.remove();
      clickListener?.remove();
    };
  }, [isAuthenticated, refreshUnreadCount, router]);
}
