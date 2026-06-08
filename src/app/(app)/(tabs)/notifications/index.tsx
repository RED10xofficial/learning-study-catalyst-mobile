import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { NotificationAlertCard } from '@/components/NotificationAlertCard';
import { NotificationTabBar } from '@/components/NotificationTabBar';
import { ListPagination } from '@/components/ui/ListPagination';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { ScreenEdge } from '@/components/ui/ScreenEdge';
import {
  listNotifications,
  markAllNotificationsRead,
  type StudentNotification,
} from '@/lib/notifications-api';
import { parseListResponse } from '@/lib/pagination';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { notificationDetailHref } from '@/lib/routes';
import { useNotificationUnread } from '@/hooks/useNotificationUnread';

export default function NotificationsScreen() {
  const router = useRouter();
  const { unreadCount, refreshUnreadCount } = useNotificationUnread();
  const [filterUnread, setFilterUnread] = useState(false);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<StudentNotification[]>([]);
  const [pagination, setPagination] = useState(
    parseListResponse<StudentNotification>(null, 'notifications', 1).pagination,
  );
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const load = useCallback(
    async (p: number) => {
      setLoading(true);
      const res = await listNotifications({ unreadOnly: filterUnread, page: p });
      if (res.status === 'success' && res.data) {
        const parsed = parseListResponse<StudentNotification>(
          res.data as Record<string, unknown>,
          'notifications',
          p,
        );
        setItems(parsed.items);
        setPagination(parsed.pagination);
      }
      setLoading(false);
    },
    [filterUnread],
  );

  useEffect(() => {
    void refreshUnreadCount();
  }, [refreshUnreadCount]);

  useEffect(() => {
    void load(page);
  }, [page, load]);

  function onTabChange(tab: 'all' | 'unread') {
    setFilterUnread(tab === 'unread');
    setPage(1);
  }

  async function markAllRead() {
    setMarkingAll(true);
    await markAllNotificationsRead();
    await refreshUnreadCount();
    await load(page);
    setMarkingAll(false);
  }

  return (
    <Screen scroll={false}>
      <PageHeader title="Alerts" subtitle="Stay updated on your study activity" />
      <ScreenEdge>
        <View style={styles.toolbar}>
          <NotificationTabBar
            active={filterUnread ? 'unread' : 'all'}
            unreadCount={unreadCount}
            onChange={onTabChange}
          />
          <Pressable
            onPress={markAllRead}
            disabled={markingAll || unreadCount === 0}
            style={styles.markAllBtn}
          >
            <Text
              style={[
                styles.markAll,
                (markingAll || unreadCount === 0) && styles.markAllDisabled,
              ]}
            >
              {markingAll ? 'Updating…' : 'Mark all read'}
            </Text>
          </Pressable>
        </View>
      </ScreenEdge>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => n.id}
          renderItem={({ item }) => (
            <NotificationAlertCard
              notification={item}
              onPress={() => router.push(notificationDetailHref(item.id))}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.empty}>
                {filterUnread ? 'No unread alerts.' : 'No alerts yet.'}
              </Text>
            </View>
          }
          ListFooterComponent={
            <ListPagination pagination={pagination} onPageChange={setPage} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    marginBottom: 4,
  },
  markAllBtn: {
    alignSelf: 'flex-end',
    marginTop: -4,
    marginBottom: 8,
  },
  markAll: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  markAllDisabled: {
    color: colors.gray400,
  },
  listContent: {
    paddingHorizontal: SCREEN_EDGE_PADDING,
    paddingBottom: 24,
    flexGrow: 1,
  },
  emptyWrap: {
    paddingTop: 32,
    alignItems: 'center',
  },
  empty: {
    fontSize: 14,
    color: colors.gray500,
    textAlign: 'center',
  },
});
