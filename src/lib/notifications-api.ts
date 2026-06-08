import { apiFetch } from '@/lib/api';
import { PAGE_SIZE } from '@/lib/pagination';

export interface StudentNotification {
  id: string;
  title: string;
  body: string;
  publishedAt: string | null;
  readAt: string | null;
  isRead: boolean;
}

export interface StudentNotificationDetail extends StudentNotification {
  createdAt: string;
  createdByName: string;
  audienceLabel: string;
}

function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') q.set(key, String(value));
  }
  const s = q.toString();
  return s ? `?${s}` : '';
}

export async function listNotifications(params?: {
  unreadOnly?: boolean;
  page?: number;
  limit?: number;
}) {
  return apiFetch<{
    notifications: StudentNotification[];
    pagination: { page: number; limit: number; total: number; hasMore: boolean };
  }>(
    `/notifications${buildQuery({
      unreadOnly: params?.unreadOnly ? 'true' : undefined,
      page: params?.page ?? 1,
      limit: params?.limit ?? PAGE_SIZE,
    })}`,
  );
}

export async function getNotificationUnreadCount() {
  return apiFetch<{ unreadCount: number }>('/notifications/unread-count');
}

export async function getNotification(id: string) {
  return apiFetch<{ notification: StudentNotificationDetail }>(
    `/notifications/${encodeURIComponent(id)}`,
  );
}

export async function markNotificationRead(id: string) {
  return apiFetch<{ notification: StudentNotificationDetail }>(
    `/notifications/${encodeURIComponent(id)}/read`,
    { method: 'POST' },
  );
}

export async function markAllNotificationsRead() {
  return apiFetch<{ markedCount: number }>('/notifications/read-all', { method: 'POST' });
}
