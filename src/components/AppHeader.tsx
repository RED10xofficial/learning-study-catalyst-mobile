import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bell,
  Crown,
  HelpCircle,
  LogOut,
  Settings,
  UserCircle,
} from 'lucide-react-native';
import { APP_HEADER_BODY_HEIGHT } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { useNotificationUnread } from '@/hooks/useNotificationUnread';
import { useUpgradePremiumContext } from '@/contexts/UpgradePremiumContext';
import { listNotifications, type StudentNotification } from '@/lib/notifications-api';
import { ROUTES, notificationDetailHref } from '@/lib/routes';
import { logoutApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';

type Props = {
  showBack?: boolean;
  onBack?: () => void;
};

export function AppHeader({ showBack, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isPremium = user?.membershipType === 'premium';
  const premium = useUpgradePremiumContext();
  const { unreadCount, refreshUnreadCount } = useNotificationUnread();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [previewItems, setPreviewItems] = useState<StudentNotification[]>([]);
  const [loggingOut, setLoggingOut] = useState(false);

  const initials = (user?.name ?? 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  useEffect(() => {
    void refreshUnreadCount();
  }, [refreshUnreadCount]);

  async function loadPreview() {
    const res = await listNotifications({ page: 1, limit: 5 });
    if (res.status === 'success' && res.data?.notifications) {
      setPreviewItems(res.data.notifications);
    }
  }

  const headerBottom = insets.top + APP_HEADER_BODY_HEIGHT;

  function closeAllMenus() {
    setMenuOpen(false);
    setNotifOpen(false);
    setSettingsOpen(false);
  }

  function toggleSettings() {
    setMenuOpen(false);
    setNotifOpen(false);
    setSettingsOpen((v) => !v);
  }

  function openNotifications() {
    setSettingsOpen(false);
    setMenuOpen(false);
    const opening = !notifOpen;
    setNotifOpen(opening);
    if (opening) void loadPreview();
  }

  function openProfileMenu() {
    setSettingsOpen(false);
    setNotifOpen(false);
    setMenuOpen((v) => !v);
  }

  function goPremium() {
    closeAllMenus();
    premium.openModal();
  }

  function goHelp() {
    closeAllMenus();
    Alert.alert(
      'Help',
      'Need assistance? Contact your administrator or use the Study Catalyst web app for full help resources.',
    );
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutApi();
      router.replace(ROUTES.LOGIN);
    } finally {
      setLoggingOut(false);
      setMenuOpen(false);
    }
  }

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: insets.top,
          height: insets.top + APP_HEADER_BODY_HEIGHT,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.sideStart}>
          {showBack ? (
            <Pressable
              onPress={onBack ?? (() => router.back())}
              style={styles.iconBtn}
              
              hitSlop={8}
              accessibilityLabel="Go back"
            >
              <ArrowLeft size={22} color={colors.primaryDark} strokeWidth={2} />
            </Pressable>
          ) : (
            <Pressable
              onPress={openProfileMenu}
              accessibilityLabel="Profile menu"
              accessibilityState={{ expanded: menuOpen }}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials || '?'}</Text>
              </View>
            </Pressable>
          )}
        </View>

        <View style={styles.logoWrap} pointerEvents="none">
          <Image
            source={require('@/assets/tsc-logo.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Study Catalyst"
          />
        </View>

        <View style={styles.sideEnd}>
          <Pressable
            onPress={toggleSettings}
            style={[styles.iconBtn, settingsOpen && styles.iconBtnActive]}
            accessibilityLabel="Settings"
            accessibilityState={{ expanded: settingsOpen }}
          >
            <Settings size={18} color={colors.primaryDark} strokeWidth={2} />
          </Pressable>

          <Pressable
            onPress={openNotifications}
            style={[styles.iconBtn, notifOpen && styles.iconBtnActive]}
            accessibilityLabel="Notifications"
            accessibilityState={{ expanded: notifOpen }}
          >
            <Bell size={18} color={colors.primaryDark} strokeWidth={2} />
            {unreadCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      {(menuOpen || notifOpen || settingsOpen) && (
        <Modal transparent visible animationType="fade" onRequestClose={closeAllMenus}>
          <View style={styles.modalHost}>
            <Pressable style={styles.overlay} onPress={closeAllMenus} />

            {settingsOpen ? (
              <View style={[styles.settingsPanel, { top: headerBottom + 6, right: 96 }]}>
                <Pressable style={styles.settingsRow} onPress={goHelp}>
                  <HelpCircle size={18} color={colors.gray500} strokeWidth={2} />
                  <Text style={styles.settingsRowText}>Help</Text>
                </Pressable>
                {!isPremium ? (
                  <Pressable style={styles.settingsRow} onPress={goPremium}>
                    <Crown size={18} color="#F59E0B" strokeWidth={2} />
                    <Text style={styles.settingsRowText}>Upgrade to Premium</Text>
                  </Pressable>
                ) : (
                  <View style={styles.settingsRowMuted}>
                    <Crown size={18} color={colors.emerald500} strokeWidth={2} />
                    <Text style={styles.settingsRowMutedText}>Premium member</Text>
                  </View>
                )}
              </View>
            ) : null}

            {menuOpen ? (
              <View style={[styles.dropdown, { top: headerBottom + 6 }]}>
                <View style={styles.dropdownHeader}>
                  <Text style={styles.dropdownName} numberOfLines={1}>{user?.name}</Text>
                  <Text style={styles.dropdownEmail} numberOfLines={1}>{user?.email}</Text>
                </View>
                <Pressable
                  style={styles.dropdownItem}
                  onPress={() => {
                    closeAllMenus();
                    router.push(ROUTES.PROFILE);
                  }}
                >
                  <UserCircle size={16} color={colors.gray400} strokeWidth={2} />
                  <Text style={styles.dropdownItemText}>Profile</Text>
                </Pressable>
                <Pressable style={styles.dropdownItem} onPress={handleLogout} disabled={loggingOut}>
                  <LogOut size={16} color={colors.red500} strokeWidth={2} />
                  <Text style={[styles.dropdownItemText, { color: colors.red500 }]}>
                    {loggingOut ? 'Logging out…' : 'Logout'}
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {notifOpen ? (
              <View style={[styles.notifPanel, { top: headerBottom + 6 }]}>
                <View style={styles.notifPanelHeader}>
                  <Text style={styles.notifTitle}>Notifications</Text>
                  {unreadCount > 0 ? (
                    <Text style={styles.notifSub}>{unreadCount} unread</Text>
                  ) : null}
                </View>
                <ScrollView style={styles.notifList} nestedScrollEnabled>
                  {previewItems.length === 0 ? (
                    <Text style={styles.notifEmpty}>No notifications yet</Text>
                  ) : (
                    previewItems.map((n) => (
                      <Pressable
                        key={n.id}
                        style={[styles.notifRow, !n.isRead && styles.notifRowUnread]}
                        onPress={() => {
                          closeAllMenus();
                          router.push(notificationDetailHref(n.id));
                        }}
                      >
                        <View style={[styles.notifDot, n.isRead && styles.notifDotRead]} />
                        <View style={styles.notifBody}>
                          <Text style={styles.notifRowTitle} numberOfLines={1}>{n.title}</Text>
                          <Text style={styles.notifRowPreview} numberOfLines={2}>{n.body}</Text>
                        </View>
                      </Pressable>
                    ))
                  )}
                </ScrollView>
                <Pressable
                  style={styles.notifFooter}
                  onPress={() => {
                    closeAllMenus();
                    router.push(ROUTES.NOTIFICATIONS);
                  }}
                >
                  <Text style={styles.notifFooterText}>View all</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.background,
    zIndex: 30,
  },
  headerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  sideStart: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 36,
    zIndex: 1,
  },
  sideEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    zIndex: 1,
  },
  logoWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 150,
    height: 45,
  },
  modalHost: {
    flex: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10
  },
  iconBtnActive: {
    backgroundColor: colors.primaryLight3,
  },
  settingsPanel: {
    position: 'absolute',
    minWidth: 200,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.gray100,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
    zIndex: 2,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  settingsRowText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.gray700,
  },
  settingsRowMuted: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  settingsRowMutedText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.gray500,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#fff',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  dropdown: {
    position: 'absolute',
    left: 12,
    width: 208,
    zIndex: 2,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.gray100,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  dropdownHeader: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
  },
  dropdownName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  dropdownEmail: {
    fontSize: 11,
    color: colors.gray500,
    marginTop: 2,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dropdownItemText: {
    fontSize: 14,
    color: colors.gray700,
  },
  notifPanel: {
    position: 'absolute',
    right: 12,
    left: 12,
    maxWidth: 320,
    alignSelf: 'flex-end',
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.gray100,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    zIndex: 2,
    maxHeight: 360,
  },
  notifPanelHeader: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray100,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
  },
  notifSub: {
    fontSize: 11,
    color: colors.gray500,
    marginTop: 2,
  },
  notifList: {
    maxHeight: 220,
  },
  notifEmpty: {
    padding: 24,
    textAlign: 'center',
    fontSize: 12,
    color: colors.gray400,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  notifRowUnread: {
    backgroundColor: 'rgba(48,125,255,0.04)',
  },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 6,
  },
  notifDotRead: {
    backgroundColor: 'transparent',
  },
  notifBody: { flex: 1 },
  notifRowTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray900,
  },
  notifRowPreview: {
    fontSize: 11,
    color: colors.gray500,
    marginTop: 2,
  },
  notifFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.gray100,
    paddingVertical: 10,
    alignItems: 'center',
  },
  notifFooterText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
});
