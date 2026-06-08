import { useCallback } from 'react';
import { useNotificationUnreadStore } from '@/stores/notification-unread';

export function useNotificationUnread() {
  const unreadCount = useNotificationUnreadStore((s) => s.unreadCount);
  const refreshUnreadCount = useNotificationUnreadStore((s) => s.refreshUnreadCount);

  const stableRefresh = useCallback(async () => {
    await refreshUnreadCount();
  }, [refreshUnreadCount]);

  return { unreadCount, refreshUnreadCount: stableRefresh };
}
