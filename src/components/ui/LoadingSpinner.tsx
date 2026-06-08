import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';

export function LoadingSpinner({ full }: { full?: boolean }) {
  return (
    <View style={[styles.wrap, full && styles.full]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 24, alignItems: 'center' },
  full: { flex: 1, justifyContent: 'center' },
});
