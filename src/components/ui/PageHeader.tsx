import { StyleSheet, Text, View } from 'react-native';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
};

export function PageHeader({ eyebrow, title, subtitle }: Props) {
  return (
    <View style={styles.wrap}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: SCREEN_EDGE_PADDING,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.gray400,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.gray900,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: colors.gray500,
    marginTop: 4,
    lineHeight: 18,
  },
});
