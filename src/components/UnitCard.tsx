import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BookOpen, Crown } from 'lucide-react-native';
import { getImageSrc } from '@/lib/api';
import { colors } from '@/constants/theme';
import { formatTagsLine } from '@/utils/tags';

export type UnitItem = {
  id: string;
  unitName: string;
  imageUrl: string | null;
  tags: string;
  accessType: 'free' | 'premium';
  examTypeName?: string | null;
};

type Props = {
  unit: UnitItem;
  onPress: () => void;
};

export function UnitCard({ unit, onPress }: Props) {
  const src = getImageSrc(unit.imageUrl);
  const tagsLine = formatTagsLine(unit.tags);
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.imageWrap}>
        {src ? (
          <Image source={{ uri: src }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <BookOpen size={32} color={colors.gray400} />
          </View>
        )}
        {unit.examTypeName ? (
          <View style={styles.examTypeBadge}>
            <Text style={styles.examTypeText} numberOfLines={1} ellipsizeMode="tail">
              {unit.examTypeName}
            </Text>
          </View>
        ) : null}
        {unit.accessType === 'premium' ? (
          <View style={styles.crownBadge}>
            <Crown size={14} color="#FCD34D" fill="#FCD34D" />
          </View>
        ) : null}
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {unit.unitName}
        </Text>
        {tagsLine ? (
          <Text style={styles.tagsLine} numberOfLines={1} ellipsizeMode="tail">
            {tagsLine}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray100,
    overflow: 'hidden',
    marginBottom: 12,
  },
  imageWrap: { height: 140, backgroundColor: colors.gray100 },
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  examTypeBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    maxWidth: '68%',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  examTypeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.white,
  },
  crownBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(252, 211, 77, 0.35)',
  },
  body: { padding: 12 },
  title: { fontSize: 14, fontWeight: '700', color: colors.gray900 },
  tagsLine: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.gray500,
    marginTop: 6,
  },
});
