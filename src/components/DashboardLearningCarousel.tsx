import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BookOpen } from 'lucide-react-native';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import type { EnrichedProgressItem } from '@/lib/progress';
import { ROUTES, unitQuestionsHref } from '@/lib/routes';
import { getImageSrc } from '@/lib/api';

const CARD_WIDTH = 272;
const CARD_GAP = 12;

const CARD_GRADIENTS = [
  { colors: ['#6BA8FF', '#307DFF', '#1434A4'], start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
  { colors: ['#6BA8FF', '#307DFF', '#1434A4'], start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
  { colors: ['#6BA8FF', '#307DFF', '#1434A4'], start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
] as const;

type Props = {
  items: EnrichedProgressItem[];
};

export function DashboardLearningCarousel({ items }: Props) {
  const router = useRouter();

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>My Learning</Text>
        <Pressable onPress={() => router.push(ROUTES.MY_LEARNING)} hitSlop={8}>
          <Text style={styles.viewAll}>View All</Text>
        </Pressable>
      </View>

      {items.length === 0 ? (
        <Text style={[styles.empty, styles.edgeText]}>No units in progress yet.</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselContent}
          decelerationRate="fast"
          snapToInterval={CARD_WIDTH + CARD_GAP}
          snapToAlignment="start"
        >
          {items.map((item, index) => {
            const imageSrc = getImageSrc(item.imageUrl);
            const pct = item.isComplete ? 100 : item.pct;
            const gradient = CARD_GRADIENTS[index % CARD_GRADIENTS.length];

            return (
              <Pressable
                key={item.unitId}
                style={[styles.cardPressable, { width: CARD_WIDTH }]}
                onPress={() => router.push(unitQuestionsHref(item.unitId, item.unitName))}
              >
                <LinearGradient
                  colors={[...gradient.colors]}
                  start={gradient.start}
                  end={gradient.end}
                  style={styles.cardGradient}
                >
                <View style={styles.cardTop}>
                  <View style={styles.thumb}>
                    {imageSrc ? (
                      <Image source={{ uri: imageSrc }} style={styles.thumbImage} />
                    ) : (
                      <View style={styles.thumbPlaceholder}>
                        <BookOpen size={20} color="rgba(255,255,255,0.9)" />
                      </View>
                    )}
                  </View>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.unitName}
                  </Text>
                </View>

                <View style={styles.progressHead}>
                  <Text style={styles.progressLabel}>Progress</Text>
                  <Text style={styles.progressPct}>{pct}%</Text>
                </View>

                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${Math.min(pct, 100)}%` }]} />
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.questionsMeta}>
                    {item.answeredCount} / {item.totalQuestions} questions
                  </Text>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusPillText}>
                      {item.isComplete ? 'Completed' : 'In progress'}
                    </Text>
                  </View>
                </View>
                </LinearGradient>
              </Pressable>
            );
          })}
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
  cardPressable: {
    borderRadius: 20,
    overflow: 'hidden',
    minHeight: 168,
  },
  cardGradient: {
    flex: 1,
    padding: 16,
    minHeight: 168,
    borderRadius: 20,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.2)',
    flexShrink: 0,
  },
  thumbImage: { width: '100%', height: '100%' },
  thumbPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 20,
  },
  progressHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
  },
  progressPct: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.28)',
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.white,
    minWidth: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  questionsMeta: {
    flex: 1,
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.85)',
  },
  statusPill: {
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    flexShrink: 0,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.gray800,
  },
});
