import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOTTOM_DOCK_BODY_HEIGHT } from '@/constants/layout';
import { colors, spacing } from '@/constants/theme';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  padded?: boolean;
  /** When true (default), content sits inside AppShell — no extra top safe area. */
  inShell?: boolean;
  /** When false, scroll content does not stretch (avoids gap below short pages). */
  contentFills?: boolean;
};

export function Screen({
  children,
  scroll = true,
  style,
  padded = false,
  inShell = true,
  contentFills = true,
}: Props) {
  const insets = useSafeAreaInsets();
  const bottomPad = inShell
    ? Math.max(insets.bottom, 16)
    : insets.bottom + BOTTOM_DOCK_BODY_HEIGHT + 16;

  const content = (
    <View style={[styles.inner, padded && styles.padded, style]}>{children}</View>
  );

  if (scroll) {
    return (
      <ScrollView
        style={styles.root}
        contentContainerStyle={{
          paddingBottom: bottomPad,
          ...(contentFills ? { flexGrow: 1 } : null),
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {content}
      </ScrollView>
    );
  }

  return <View style={[styles.root, style]}>{content}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  inner: { flex: 1 },
  padded: { paddingHorizontal: spacing.screenPadding },
});
