import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { UnitItem } from '@/components/UnitCard';
import { UnitHeroCard } from '@/components/UnitHeroCard';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { ROUTES, unitQuestionsHref } from '@/lib/routes';

const CARD_WIDTH = 260;
const CARD_HEIGHT = 220;
const CARD_GAP = 12;
const MAX_UNITS = 4;

type Props = {
  units: UnitItem[];
};

export function DashboardUnitsCarousel({ units }: Props) {
  const router = useRouter();
  const preview = units.slice(0, MAX_UNITS);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Units</Text>
        <Pressable onPress={() => router.push(ROUTES.UNITS)} hitSlop={8}>
          <Text style={styles.viewAll}>View All</Text>
        </Pressable>
      </View>

      {preview.length === 0 ? (
        <Text style={[styles.empty, styles.edgeText]}>No units available.</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselContent}
          decelerationRate="fast"
          snapToInterval={CARD_WIDTH + CARD_GAP}
          snapToAlignment="start"
        >
          {preview.map((unit) => (
            <UnitHeroCard
              key={unit.id}
              unit={unit}
              style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
              onPress={() => router.push(unitQuestionsHref(unit.id, unit.unitName))}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 20 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    paddingHorizontal: SCREEN_EDGE_PADDING,
  },
  edgeText: {
    paddingHorizontal: SCREEN_EDGE_PADDING,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.gray900 },
  viewAll: { fontSize: 14, fontWeight: '600', color: colors.primary },
  empty: { fontSize: 13, color: colors.gray500 },
  carouselContent: {
    paddingLeft: SCREEN_EDGE_PADDING,
    paddingRight: SCREEN_EDGE_PADDING,
    gap: CARD_GAP,
  },
});
