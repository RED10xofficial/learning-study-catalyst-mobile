import { LinearGradient } from 'expo-linear-gradient';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getImageSrc } from '@/lib/api';
import { colors } from '@/constants/theme';
import { examAttendedDate, type ExamListItem } from '@/utils/examDisplay';

const UNIT_PLACEHOLDER = require('@/assets/images/placeholder.jpg');

type Props = {
  exam: ExamListItem;
  unitName: string;
  unitImageUrl: string | null;
  onPress: () => void;
};

function statusStyle(status: string) {
  if (status === 'active') return styles.statusActive;
  if (status === 'submitted') return styles.statusSubmitted;
  return styles.statusDefault;
}

export function ExamListCard({ exam, unitName, unitImageUrl, onPress }: Props) {
  const remoteSrc = getImageSrc(unitImageUrl);
  const attendedDate = examAttendedDate(exam);
  const difficulty =
    exam.difficulty.charAt(0).toUpperCase() + exam.difficulty.slice(1);
  const status = exam.status.charAt(0).toUpperCase() + exam.status.slice(1);
  const showScore = exam.status === 'submitted' && exam.score != null;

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
          <Text style={styles.unit} numberOfLines={2}>
            {unitName}
          </Text>

          <View style={styles.chipRow}>
            <View style={styles.difficultyChip}>
              <Text style={styles.difficultyText}>{difficulty}</Text>
            </View>
            <View style={[styles.statusChip, statusStyle(exam.status)]}>
              <Text style={styles.statusText}>{status}</Text>
            </View>
          </View>

          <View style={styles.footerRow}>
            {attendedDate ? (
              <Text style={styles.date}>{attendedDate}</Text>
            ) : (
              <View />
            )}
            {showScore ? (
              <View style={styles.scorePill}>
                <Text style={styles.scoreText}>{Math.round(exam.score!)}%</Text>
              </View>
            ) : null}
          </View>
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
    backgroundColor: colors.primaryLight3,
    top: -44,
    right: -36,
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
  unit: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray900,
    textTransform: 'capitalize',
    lineHeight: 20,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  difficultyChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.primaryLight3,
    borderWidth: 1,
    borderColor: colors.primaryLight2,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
    textTransform: 'capitalize',
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusActive: {
    backgroundColor: 'rgba(251, 191, 36, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
  },
  statusSubmitted: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  statusDefault: {
    backgroundColor: colors.gray100,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.gray700,
    textTransform: 'capitalize',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  date: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.gray500,
  },
  scorePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primaryLight6,
  },
  scoreText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primaryDark,
  },
});
