import { useSegments } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { BottomDock } from '@/components/BottomDock';
import { APP_HEADER_BODY_HEIGHT, BOTTOM_DOCK_BODY_HEIGHT } from '@/constants/layout';
import { colors } from '@/constants/theme';

type Props = {
  children: ReactNode;
};

export function AppShell({ children }: Props) {
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const showDock = segments[1] === '(tabs)';
  const showBack = segments[1] !== '(tabs)';

  const headerOffset = insets.top + APP_HEADER_BODY_HEIGHT;
  /** Tab screens reserve space for the dock; stack screens (e.g. Questions) fill edge-to-edge. */
  const dockOffset = showDock
    ? BOTTOM_DOCK_BODY_HEIGHT + Math.max(insets.bottom, 8)
    : 0;

  return (
    <View style={styles.root}>
      <View style={styles.headerWrap}>
        <AppHeader showBack={showBack} />
      </View>
      <View
        style={[
          styles.content,
          {
            paddingTop: headerOffset,
            paddingBottom: dockOffset,
          },
        ]}
      >
        {children}
      </View>
      {showDock ? <BottomDock /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
  content: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
