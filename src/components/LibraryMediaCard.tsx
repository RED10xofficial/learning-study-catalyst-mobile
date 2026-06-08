import { LinearGradient } from 'expo-linear-gradient';
import { FileText, Play } from 'lucide-react-native';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors } from '@/constants/theme';

type MediaKind = 'video' | 'pdf';

type Props = {
  kind: MediaKind;
  title: string;
  thumbnailUri?: string | null;
  accessType?: 'free' | 'premium';
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export function LibraryMediaCard({
  kind,
  title,
  thumbnailUri,
  accessType,
  onPress,
  style,
}: Props) {
  const isPremium = accessType === 'premium';
  const PlaceholderIcon = kind === 'video' ? Play : FileText;
  const placeholderColors =
    kind === 'video'
      ? (['#E8F0FF', '#D6E4FF'] as const)
      : (['#FFF4E6', '#FFE8CC'] as const);
  const iconColor = kind === 'video' ? colors.primary : '#D97706';

  return (
    <Pressable style={[styles.cardOuter, style]} onPress={onPress}>
      <View style={styles.card}>
        <View style={styles.mediaFrame}>
          {thumbnailUri ? (
            <Image source={{ uri: thumbnailUri }} style={styles.mediaImage} resizeMode="cover" />
          ) : (
            <LinearGradient
              colors={placeholderColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.placeholder}
            >
              <View style={styles.iconCircle}>
                <PlaceholderIcon
                  size={kind === 'video' ? 28 : 26}
                  color={iconColor}
                />
              </View>
            </LinearGradient>
          )}

          {isPremium ? (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumText}>Premium</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.footer}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    borderRadius: 14,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  card: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.primaryLight3,
  },
  mediaFrame: {
    aspectRatio: 16 / 10,
    backgroundColor: colors.gray100,
    position: 'relative',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(17, 24, 39, 0.82)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  premiumText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.amber400,
    letterSpacing: 0.2,
  },
  footer: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    minHeight: 52,
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray800,
    lineHeight: 18,
    textTransform: 'capitalize',
  },
});
