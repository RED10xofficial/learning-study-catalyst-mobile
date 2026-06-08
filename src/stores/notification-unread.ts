import { create } from 'zustand';
import { getNotificationUnreadCount } from '@/lib/notifications-api';

type State = {
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
};

export const useNotificationUnreadStore = create<State>((set) => ({
  unreadCount: 0,
  refreshUnreadCount: async () => {
    try {
      const res = await getNotificationUnreadCount();
      if (res.status === 'success' && res.data) {
        set({ unreadCount: res.data.unreadCount });
      }
    } catch {
      /* ignore */
    }
  },
}));
