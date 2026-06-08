import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell } from 'lucide-react-native';
import { colors } from '@/constants/theme';
import type { StudentNotification } from '@/lib/notifications-api';
import { formatNotificationDate } from '@/utils/notificationDisplay';

type Props = {
  notification: StudentNotification;
  onPress: () => void;
};

export function NotificationAlertCard({ notification, onPress }: Props) {
  const dateLabel = formatNotificationDate(notification.publishedAt);

  return (
    <Pressable
      style={[styles.card, !notification.isRead && styles.cardUnread]}
      onPress={onPress}
    >
      <View style={[styles.iconWrap, !notification.isRead && styles.iconWrapUnread]}>
        <Bell size={20} color={notification.isRead ? colors.gray500 : colors.primary} />
        {!notification.isRead ? <View style={styles.unreadBadge} /> : null}
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {notification.title}
          </Text>
          {dateLabel ? <Text style={styles.date}>{dateLabel}</Text> : null}
        </View>
        <Text style={styles.message} numberOfLines={2}>
          {notification.body}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.gray100,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  cardUnread: {
    borderColor: colors.primaryLight6,
    backgroundColor: '#FAFCFF',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    position: 'relative',
  },
  iconWrapUnread: {
    backgroundColor: colors.primaryLight3,
  },
  unreadBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  content: {
    flex: 1,
    minWidth: 0,
    paddingTop: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 4,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray900,
    lineHeight: 20,
    textTransform: 'capitalize',
  },
  date: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.gray500,
    flexShrink: 0,
    marginTop: 2,
  },
  message: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.gray500,
    lineHeight: 18,
    textTransform: 'capitalize',
  },
});
