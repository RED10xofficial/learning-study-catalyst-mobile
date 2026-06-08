import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Horizontal screen padding for non–full-bleed blocks (lists, grids, cards). */
export function ScreenEdge({ children, style }: Props) {
  return <View style={[styles.edge, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  edge: { paddingHorizontal: SCREEN_EDGE_PADDING },
});
