import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CheckCircle } from 'lucide-react-native';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { getImageSrc } from '@/lib/api';
import { formatProgressDate, type EnrichedProgressItem } from '@/lib/progress';
import { unitQuestionsHref } from '@/lib/routes';

const CARD_WIDTH = 272;
const CARD_GAP = 12;
const UNIT_PLACEHOLDER = require('@/assets/images/placeholder.jpg');

type Props = {
  title: string;
  items: EnrichedProgressItem[];
  emptyText: string;
};

function CompletedCarouselCard({
  item,
  onPress,
}: {
  item: EnrichedProgressItem;
  onPress: () => void;
}) {
  const remoteSrc = getImageSrc(item.imageUrl);
  const completedDate = formatProgressDate(item.completedAt);

  return (
    <Pressable style={styles.cardPressable} onPress={onPress}>
      <View style={styles.completedCard}>
        <View style={styles.completedImageWrap}>
          <Image
            source={remoteSrc ? { uri: remoteSrc } : UNIT_PLACEHOLDER}
            style={styles.completedImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.55)']}
            style={styles.completedImageOverlay}
          />
          <View style={styles.completedBadge}>
            <CheckCircle size={14} color={colors.white} />
            <Text style={styles.completedBadgeText}>Completed</Text>
          </View>
        </View>

        <View style={styles.completedBody}>
          <Text style={styles.completedTitle} numberOfLines={2}>
            {item.unitName}
          </Text>
          {completedDate ? (
            <Text style={styles.completedDate}>Completed on {completedDate}</Text>
          ) : (
            <Text style={styles.completedDate}>All questions answered</Text>
          )}
          <Text style={styles.completedMeta}>
            {item.totalQuestions} questions
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export function LearningSectionCarousel({ title, items, emptyText }: Props) {
  const router = useRouter();

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>

      {items.length === 0 ? (
        <Text style={[styles.empty, styles.edgeText]}>{emptyText}</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselContent}
          decelerationRate="fast"
          snapToInterval={CARD_WIDTH + CARD_GAP}
          snapToAlignment="start"
        >
          {items.map((item) => (
            <CompletedCarouselCard
              key={item.unitId}
              item={item}
              onPress={() => router.push(unitQuestionsHref(item.unitId, item.unitName))}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 14,
    paddingHorizontal: SCREEN_EDGE_PADDING,
  },
  edgeText: {
    paddingHorizontal: SCREEN_EDGE_PADDING,
  },
  empty: {
    fontSize: 13,
    color: colors.gray500,
  },
  carouselContent: {
    paddingLeft: SCREEN_EDGE_PADDING,
    paddingRight: SCREEN_EDGE_PADDING,
    gap: CARD_GAP,
  },
  cardPressable: {
    width: CARD_WIDTH,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  completedCard: {
    minHeight: 220,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.22)',
  },
  completedImageWrap: {
    height: 120,
    backgroundColor: colors.gray100,
    position: 'relative',
  },
  completedImage: {
    width: '100%',
    height: '100%',
  },
  completedImageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  completedBadge: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(16, 185, 129, 0.92)',
  },
  completedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  completedBody: {
    padding: 14,
    gap: 6,
  },
  completedTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray900,
    lineHeight: 20,
    textTransform: 'capitalize',
  },
  completedDate: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.gray500,
  },
  completedMeta: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.gray400,
  },
});
