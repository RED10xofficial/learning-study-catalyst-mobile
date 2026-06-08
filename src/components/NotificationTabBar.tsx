import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell, Inbox } from 'lucide-react-native';
import { colors } from '@/constants/theme';

type Tab = 'all' | 'unread';

type Props = {
  active: Tab;
  unreadCount: number;
  onChange: (tab: Tab) => void;
};

export function NotificationTabBar({ active, unreadCount, onChange }: Props) {
  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.tab, active === 'all' && styles.tabActive]}
        onPress={() => onChange('all')}
      >
        <Inbox size={16} color={active === 'all' ? colors.gray900 : colors.gray500} />
        <Text style={[styles.tabLabel, active === 'all' && styles.tabLabelActive]}>All</Text>
      </Pressable>

      <Pressable
        style={[styles.tab, active === 'unread' && styles.tabActive]}
        onPress={() => onChange('unread')}
      >
        <Bell size={16} color={active === 'unread' ? colors.gray900 : colors.gray500} />
        <Text style={[styles.tabLabel, active === 'unread' && styles.tabLabelActive]}>
          Unread
        </Text>
        {unreadCount > 0 ? <View style={styles.unreadDot} /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.gray100,
    borderRadius: 999,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 999,
  },
  tabActive: {
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray500,
  },
  tabLabelActive: {
    color: colors.gray900,
    fontWeight: '700',
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.red500,
    marginLeft: 2,
  },
});
