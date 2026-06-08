import { LinearGradient } from 'expo-linear-gradient';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { BookOpen, Crown } from 'lucide-react-native';
import type { UnitItem } from '@/components/UnitCard';
import { colors } from '@/constants/theme';
import { getImageSrc } from '@/lib/api';
import { formatTagsLine } from '@/utils/tags';

type Props = {
  unit: UnitItem;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  /** Smaller title and padding for 2-column grids */
  compact?: boolean;
};

export function UnitHeroCard({
  unit,
  onPress,
  style,
  compact = false,
}: Props) {
  const imageSrc = getImageSrc(unit.imageUrl);
  const tagsLine = formatTagsLine(unit.tags);
  const isPremium = unit.accessType === 'premium';

  return (
    <Pressable onPress={onPress} style={[styles.card, style]}>
      {imageSrc ? (
        <Image source={{ uri: imageSrc }} style={styles.cardImage} />
      ) : (
        <View style={styles.cardPlaceholder}>
          <BookOpen size={36} color={colors.gray400} />
        </View>
      )}

      <LinearGradient
        colors={[
          'rgba(0,0,0,0.78)',
          'rgba(0,0,0,0.42)',
          'rgba(0,0,0,0.05)',
          'rgba(0,0,0,0.55)',
        ]}
        locations={[0, 0.28, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      {unit.examTypeName || isPremium ? (
        <View style={[styles.cardTop, compact && styles.cardTopCompact]}>
          {unit.examTypeName ? (
            <View
              style={[
                styles.examTypeBadge,
                compact && styles.examTypeBadgeCompact,
                isPremium && styles.examTypeBadgeWithCrown,
              ]}
            >
              <Text
                style={[styles.examTypeText, compact && styles.examTypeTextCompact]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {unit.examTypeName}
              </Text>
            </View>
          ) : (
            <View style={styles.topSpacer} />
          )}
          {isPremium ? (
            <View style={styles.crownBadge}>
              <Crown size={compact ? 12 : 14} color="#FCD34D" fill="#FCD34D" />
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={[styles.cardBottom, compact && styles.cardBottomCompact]}>
        <Text
          style={[styles.unitTitle, compact && styles.unitTitleCompact]}
          numberOfLines={2}
        >
          {unit.unitName}
        </Text>
        {tagsLine ? (
          <Text
            style={[styles.tagsLine, compact && styles.tagsLineCompact]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {tagsLine}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: colors.gray800,
  },
  cardImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  cardPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gray700,
  },
  cardTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  cardTopCompact: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 6,
  },
  topSpacer: {
    flex: 1,
  },
  examTypeBadge: {
    flexShrink: 1,
    minWidth: 0,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.42)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  examTypeBadgeCompact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  examTypeBadgeWithCrown: {
    maxWidth: '72%',
  },
  examTypeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.2,
  },
  examTypeTextCompact: {
    fontSize: 9,
  },
  crownBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.42)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(252, 211, 77, 0.35)',
    flexShrink: 0,
  },
  cardBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingBottom: 16,
    paddingTop: 24,
  },
  cardBottomCompact: {
    paddingHorizontal: 10,
    paddingBottom: 12,
    paddingTop: 16,
  },
  unitTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.white,
    lineHeight: 22,
    letterSpacing: -0.3,
  },
  unitTitleCompact: {
    fontSize: 14,
    lineHeight: 18,
  },
  tagsLine: {
    fontSize: 10,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.72)',
    marginTop: 4,
  },
  tagsLineCompact: {
    fontSize: 9,
    marginTop: 3,
  },
});
