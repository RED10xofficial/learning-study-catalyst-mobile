import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { getImageSrc } from '@/lib/api';
import { examHref, examResultHref, ROUTES } from '@/lib/routes';
import { examAttendedDate, type ExamListItem } from '@/utils/examDisplay';

const UNIT_PLACEHOLDER = require('@/assets/images/placeholder.jpg');
const MAX_CARDS = 4;

type UnitMeta = {
  name: string;
  imageUrl: string | null;
};

type Props = {
  items: ExamListItem[];
  unitNames: Record<string, string>;
  unitMeta?: Record<string, UnitMeta>;
};

function examScorePercent(item: ExamListItem): number | null {
  if (item.status === 'submitted' && item.score != null) {
    return Math.min(100, Math.round(item.score));
  }
  return null;
}

function scoreDisplay(item: ExamListItem, scorePct: number | null): string {
  if (scorePct != null) return `${scorePct}%`;
  if (item.status === 'active') return 'Active';
  return '—';
}

export function DashboardExamsGrid({ items, unitNames, unitMeta }: Props) {
  const router = useRouter();
  const preview = items.slice(0, MAX_CARDS);

  function resolveUnit(item: ExamListItem): UnitMeta {
    const meta = unitMeta?.[item.unitId];
    return {
      name: meta?.name ?? unitNames[item.unitId] ?? 'Unit',
      imageUrl: meta?.imageUrl ?? null,
    };
  }

  function openExam(item: ExamListItem) {
    if (item.status === 'active') {
      router.push(examHref(item.id));
    } else if (item.status === 'submitted') {
      router.push(examResultHref(item.id));
    }
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Recent Exams</Text>
        <Pressable onPress={() => router.push(ROUTES.MY_EXAMS)} hitSlop={8}>
          <Text style={styles.viewAll}>View All</Text>
        </Pressable>
      </View>

      {preview.length === 0 ? (
        <Text style={styles.empty}>No exams yet.</Text>
      ) : (
        <View style={styles.list}>
          {preview.map((item) => {
            const unit = resolveUnit(item);
            const remoteSrc = getImageSrc(unit.imageUrl);
            const attendedDate = examAttendedDate(item);
            const scorePct = examScorePercent(item);

            return (
              <Pressable
                key={item.id}
                style={styles.card}
                onPress={() => openExam(item)}
              >
                <View style={styles.thumbWrap}>
                  <Image
                    source={remoteSrc ? { uri: remoteSrc } : UNIT_PLACEHOLDER}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                </View>

                <View style={styles.body}>
                  <Text style={styles.unitName} numberOfLines={1}>
                    {unit.name}
                  </Text>
                  <Text style={styles.date} numberOfLines={1}>
                    {attendedDate ?? '—'}
                  </Text>
                </View>

                <Text style={[styles.score, scorePct != null && styles.scoreValue]}>
                  {scoreDisplay(item, scorePct)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const THUMB_SIZE = 44;

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
    paddingHorizontal: SCREEN_EDGE_PADDING,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.gray900 },
  viewAll: { fontSize: 14, fontWeight: '600', color: colors.primary },
  empty: { fontSize: 13, color: colors.gray500 },
  list: {
    gap: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray100,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  thumbWrap: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: colors.gray100,
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  unitName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.gray900,
    textTransform: 'capitalize',
  },
  date: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.gray500,
  },
  score: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.gray500,
    minWidth: 44,
    textAlign: 'right',
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryDark,
  },
});
