import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MoreHorizontal } from 'lucide-react-native';
import { BOTTOM_DOCK_BODY_HEIGHT } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { useStudentNavigation, type NavItem } from '@/hooks/useStudentNavigation';
import { useNotificationUnread } from '@/hooks/useNotificationUnread';

const DOCK_ACTIVE_INDICATOR_WIDTH = 40;
const DOCK_TAB_COUNT = 4;

const INDICATOR_SPRING = { damping: 22, stiffness: 280, mass: 0.8 };

const PRIMARY_KEYS = ['dashboard', 'units', 'exams'] as const;
const OVERFLOW_KEYS = ['learning', 'library', 'alerts'] as const;

type TabLayout = { x: number; width: number };

export function BottomDock() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { navItems, isActive, pathname } = useStudentNavigation();
  const { unreadCount } = useNotificationUnread();
  const [overflowOpen, setOverflowOpen] = useState(false);

  const dockBottomInset = Math.max(insets.bottom, 8);
  const dockHeight = BOTTOM_DOCK_BODY_HEIGHT + dockBottomInset;

  const primaryItems = PRIMARY_KEYS.map(
    (key) => navItems.find((item) => item.key === key)!,
  );
  const overflowItems = OVERFLOW_KEYS.map(
    (key) => navItems.find((item) => item.key === key)!,
  );

  const isOverflowActive = overflowItems.some((item) => isActive(item));

  const activeDockIndex = useMemo(() => {
    const dashboard = navItems.find((item) => item.key === 'dashboard');
    const units = navItems.find((item) => item.key === 'units');
    const exams = navItems.find((item) => item.key === 'exams');
    if (dashboard && isActive(dashboard)) return 0;
    if (units && isActive(units)) return 1;
    if (exams && isActive(exams)) return 2;
    if (isOverflowActive) return 3;
    return null;
  }, [pathname, isOverflowActive, navItems, isActive]);

  const tabLayouts = useRef<(TabLayout | null)[]>(
    Array.from({ length: DOCK_TAB_COUNT }, () => null),
  );
  const indicatorX = useSharedValue(0);
  const indicatorOpacity = useSharedValue(0);

  function moveIndicatorTo(index: number | null) {
    if (index === null) {
      indicatorOpacity.value = withTiming(0, { duration: 180 });
      return;
    }
    const layout = tabLayouts.current[index];
    if (!layout) return;
    const targetX = layout.x + layout.width / 2 - DOCK_ACTIVE_INDICATOR_WIDTH / 2;
    indicatorX.value = withSpring(targetX, INDICATOR_SPRING);
    indicatorOpacity.value = withTiming(1, { duration: 180 });
  }

  useEffect(() => {
    moveIndicatorTo(activeDockIndex);
  }, [activeDockIndex]);

  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    opacity: indicatorOpacity.value,
  }));

  function handleTabLayout(index: number) {
    return (event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout;
      tabLayouts.current[index] = { x, width };
      if (index === activeDockIndex) {
        moveIndicatorTo(activeDockIndex);
      }
    };
  }

  function closeOverflow() {
    setOverflowOpen(false);
  }

  function navigate(item: NavItem) {
    closeOverflow();
    router.push(item.href);
  }

  function renderTab(
    item: NavItem,
    tabIndex: number,
    options?: { onPress?: () => void; isMore?: boolean; showAlertsBadge?: boolean },
  ) {
    const active = options?.isMore ? isOverflowActive : isActive(item);
    const Icon = options?.isMore ? MoreHorizontal : item.icon;
    const moreHighlighted = options?.isMore && overflowOpen;
    const showBadge =
      (options?.showAlertsBadge && unreadCount > 0) ||
      (item.key === 'alerts' && unreadCount > 0);

    return (
      <Pressable
        key={item.key}
        style={styles.tab}
        onLayout={handleTabLayout(tabIndex)}
        onPress={options?.onPress ?? (() => navigate(item))}
        accessibilityLabel={options?.isMore ? 'More navigation' : item.label}
        accessibilityState={{ expanded: options?.isMore ? overflowOpen : undefined }}
      >
        <View style={styles.iconWrap}>
          <Icon
            size={20}
            color={active || moreHighlighted ? colors.primary : colors.gray500}
            strokeWidth={active || moreHighlighted ? 2.5 : 2}
          />
          {showBadge ? (
            <View style={styles.tabBadge}>
              <Text style={styles.tabBadgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[styles.tabLabel, (active || moreHighlighted) && styles.tabLabelActive]}
          numberOfLines={1}
        >
          {options?.isMore ? 'More' : item.label}
        </Text>
      </Pressable>
    );
  }

  function renderOverflowRow(item: NavItem) {
    const active = isActive(item);
    const Icon = item.icon;
    const showBadge = item.key === 'alerts' && unreadCount > 0;

    return (
      <Pressable
        key={item.key}
        style={[styles.overflowRow, active && styles.overflowRowActive]}
        onPress={() => navigate(item)}
      >
        <View style={styles.overflowIconWrap}>
          <Icon
            size={18}
            color={active ? colors.primary : colors.gray500}
            strokeWidth={active ? 2.5 : 2}
          />
          {showBadge ? (
            <View style={styles.overflowBadge}>
              <Text style={styles.tabBadgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.overflowLabel, active && styles.overflowLabelActive]}>
          {item.label}
        </Text>
      </Pressable>
    );
  }

  return (
    <>
      <View
        style={[
          styles.dock,
          {
            paddingBottom: dockBottomInset,
            height: dockHeight,
          },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[styles.dockTopIndicator, animatedIndicatorStyle]}
        />
        {primaryItems.map((item, index) => renderTab(item, index))}
        <Pressable
          style={styles.tab}
          onLayout={handleTabLayout(3)}
          onPress={() => setOverflowOpen((open) => !open)}
          accessibilityLabel="More navigation"
          accessibilityState={{ expanded: overflowOpen }}
        >
          <View style={styles.iconWrap}>
            <MoreHorizontal
              size={20}
              color={isOverflowActive || overflowOpen ? colors.primary : colors.gray500}
              strokeWidth={isOverflowActive || overflowOpen ? 2.5 : 2}
            />
            {unreadCount > 0 ? (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            ) : null}
          </View>
          <Text
            style={[
              styles.tabLabel,
              (isOverflowActive || overflowOpen) && styles.tabLabelActive,
            ]}
            numberOfLines={1}
          >
            More
          </Text>
        </Pressable>
      </View>

      {overflowOpen ? (
        <Modal transparent visible animationType="fade" onRequestClose={closeOverflow}>
          <View style={styles.modalHost}>
            <Pressable style={styles.overlay} onPress={closeOverflow} />
            <View style={[styles.overflowMenu, { bottom: dockHeight + 6, right: 8 }]}>
              {overflowItems.map((item) => renderOverflowRow(item))}
            </View>
          </View>
        </Modal>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 0,
    overflow: 'visible',
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderTopWidth: 1,
    borderTopColor: colors.gray100,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
    zIndex: 40,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingTop: 8,
    paddingBottom: 4,
    gap: 2,
    overflow: 'visible',
  },
  dockTopIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: DOCK_ACTIVE_INDICATOR_WIDTH,
    height: 3,
    borderRadius: 999,
    backgroundColor: colors.primary,
    zIndex: 2,
  },
  iconWrap: {
    position: 'relative',
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: colors.gray500,
    maxWidth: 72,
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  tabBadge: {
    position: 'absolute',
    top: -2,
    right: -6,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  tabBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#fff',
  },
  modalHost: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  overflowMenu: {
    position: 'absolute',
    minWidth: 152,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.gray100,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
    zIndex: 2,
  },
  overflowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  overflowRowActive: {
    backgroundColor: 'rgba(48,125,255,0.06)',
  },
  overflowIconWrap: {
    position: 'relative',
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overflowBadge: {
    position: 'absolute',
    top: -3,
    right: -7,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  overflowLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.gray700,
  },
  overflowLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
});
