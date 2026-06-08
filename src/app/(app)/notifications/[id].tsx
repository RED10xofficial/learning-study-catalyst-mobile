import { useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AlertCircle, Bell } from 'lucide-react-native';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { ScreenEdge } from '@/components/ui/ScreenEdge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import {
  getNotification,
  markNotificationRead,
  type StudentNotificationDetail,
} from '@/lib/notifications-api';
import { colors } from '@/constants/theme';
import { formatNotificationDate } from '@/utils/notificationDisplay';
import { useNotificationUnread } from '@/hooks/useNotificationUnread';

export default function NotificationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { refreshUnreadCount } = useNotificationUnread();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState<StudentNotificationDetail | null>(null);

  useEffect(() => {
    if (!id) {
      setError('Alert not found.');
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await getNotification(id);
        if (res.status !== 'success' || !res.data?.notification) {
          setError(res.message || 'Failed to load alert.');
          return;
        }

        const item = res.data.notification;
        setNotification(item);

        if (!item.isRead) {
          await markNotificationRead(id);
          await refreshUnreadCount();
        }
      } catch {
        setError('Something went wrong. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, refreshUnreadCount]);

  if (loading) {
    return (
      <Screen>
        <LoadingSpinner full />
      </Screen>
    );
  }

  if (error || !notification) {
    return (
      <Screen>
        <PageHeader eyebrow="Alerts" title="Alert Details" />
        <ScreenEdge>
          <View style={styles.errorCard}>
            <View style={styles.errorIcon}>
              <AlertCircle size={22} color={colors.red500} />
            </View>
            <Text style={styles.errorText}>{error || 'Failed to load alert.'}</Text>
          </View>
        </ScreenEdge>
      </Screen>
    );
  }

  const dateLabel = formatNotificationDate(notification.publishedAt ?? notification.createdAt);

  return (
    <Screen>
      <PageHeader eyebrow="Alerts" title="Alert Details" />
      <ScreenEdge>
        <View style={styles.cardOuter}>
          <LinearGradient
            colors={['#FFFFFF', '#F5F8FF', '#EEF4FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
          >
            <View style={styles.patternLayer} pointerEvents="none">
              <View style={styles.decorArc} />
              <View style={styles.decorStripe} />
            </View>

            <View style={styles.header}>
              <View style={styles.iconWrap}>
                <Bell size={22} color={colors.primary} />
              </View>
              <View style={styles.headerText}>
                <Text style={styles.title}>{notification.title}</Text>
                {dateLabel ? <Text style={styles.date}>{dateLabel}</Text> : null}
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.body}>{notification.body}</Text>

            {notification.createdByName ? (
              <View style={styles.metaSection}>
                <Text style={styles.metaLine}>
                  From <Text style={styles.metaBold}>{notification.createdByName}</Text>
                </Text>
              </View>
            ) : null}
          </LinearGradient>
        </View>
      </ScreenEdge>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    borderRadius: 20,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.primaryLight3,
    padding: 18,
  },
  patternLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  decorArc: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 9999,
    backgroundColor: colors.primaryLight3,
    top: -52,
    right: -40,
  },
  decorStripe: {
    position: 'absolute',
    width: 96,
    height: 160,
    right: -20,
    top: -16,
    borderRadius: 20,
    backgroundColor: colors.primaryLight4,
    transform: [{ rotate: '18deg' }],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    zIndex: 1,
    marginBottom: 16,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primaryLight3,
    borderWidth: 1,
    borderColor: colors.primaryLight2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
    gap: 6,
    paddingTop: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray900,
    lineHeight: 24,
    textTransform: 'capitalize',
  },
  date: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.gray500,
  },
  divider: {
    height: 1,
    backgroundColor: colors.primaryLight3,
    marginBottom: 16,
    zIndex: 1,
  },
  body: {
    fontSize: 15,
    lineHeight: 24,
    color: colors.gray700,
    textTransform: 'capitalize',
    zIndex: 1,
    marginBottom: 18,
  },
  metaSection: {
    zIndex: 1,
  },
  metaLine: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.gray500,
  },
  metaBold: {
    fontWeight: '700',
    color: colors.gray700,
  },
  errorCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray100,
    padding: 24,
    alignItems: 'center',
  },
  errorIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray700,
    textAlign: 'center',
  },
});
