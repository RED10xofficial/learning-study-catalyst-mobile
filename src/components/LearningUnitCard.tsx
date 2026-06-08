import { LinearGradient } from 'expo-linear-gradient';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getImageSrc } from '@/lib/api';
import type { EnrichedProgressItem } from '@/lib/progress';
import { colors } from '@/constants/theme';

const UNIT_PLACEHOLDER = require('@/assets/images/placeholder.jpg');

type Props = {
  item: EnrichedProgressItem;
  onPress: () => void;
};

export function LearningUnitCard({ item, onPress }: Props) {
  const remoteSrc = getImageSrc(item.imageUrl);
  const pct = item.pct;

  return (
    <Pressable style={styles.cardOuter} onPress={onPress}>
      <LinearGradient
        colors={['#FFFFFF', '#F5F8FF', '#EEF4FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.patternLayer} pointerEvents="none">
          <View style={styles.decorArc} />
          <View style={styles.decorStripe} />
        </View>

        <View style={styles.thumbSection}>
          <View style={styles.thumbFrame}>
            <Image
              source={remoteSrc ? { uri: remoteSrc } : UNIT_PLACEHOLDER}
              style={styles.thumbImage}
              resizeMode="cover"
            />
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.unitName} numberOfLines={2}>
            {item.unitName}
          </Text>

          <View style={styles.progressHead}>
            <Text style={styles.progressLabel}>Progress</Text>
            <Text style={styles.progressPct}>{pct}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min(pct, 100)}%` }]} />
          </View>
          <Text style={styles.questionsMeta}>
            {item.answeredCount} / {item.totalQuestions} questions
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const THUMB_SIZE = 84;

const styles = StyleSheet.create({
  cardOuter: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 108,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.primaryLight3,
  },
  patternLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  decorArc: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 9999,
    top: -44,
    right: -36,
    backgroundColor: colors.primaryLight3,
  },
  decorStripe: {
    position: 'absolute',
    width: 88,
    height: 140,
    right: -18,
    top: -12,
    borderRadius: 20,
    backgroundColor: colors.primaryLight4,
    transform: [{ rotate: '18deg' }],
  },
  thumbSection: {
    zIndex: 1,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 4,
  },
  thumbFrame: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.gray100,
    borderWidth: 1,
    borderColor: colors.white,
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    minWidth: 0,
    zIndex: 1,
    paddingVertical: 14,
    paddingRight: 14,
    paddingLeft: 8,
    justifyContent: 'center',
    gap: 8,
  },
  unitName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray900,
    textTransform: 'capitalize',
    lineHeight: 20,
  },
  progressHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  progressPct: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.primaryLight3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.primary,
    minWidth: 6,
  },
  questionsMeta: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.gray500,
  },
});
