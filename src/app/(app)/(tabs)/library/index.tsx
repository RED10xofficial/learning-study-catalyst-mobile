import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { UnitItem } from '@/components/UnitCard';
import { UnitHeroCard } from '@/components/UnitHeroCard';
import { ListPagination } from '@/components/ui/ListPagination';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { listLibraryUnits } from '@/lib/library-api';
import { parseListResponse } from '@/lib/pagination';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { libraryUnitHref } from '@/lib/routes';

const GRID_GAP = 12;
const CARD_ASPECT = 220 / 260;

export default function LibraryScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth =
    (screenWidth - SCREEN_EDGE_PADDING * 2 - GRID_GAP) / 2;
  const cardHeight = cardWidth * CARD_ASPECT;
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<UnitItem[]>([]);
  const [pagination, setPagination] = useState(
    parseListResponse<UnitItem>(null, 'units', 1).pagination,
  );
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (p: number) => {
    setLoading(true);
    const res = await listLibraryUnits({ page: p });
    if (res.status === 'success' && res.data) {
      const parsed = parseListResponse<UnitItem>(
        res.data as Record<string, unknown>,
        'units',
        p,
      );
      setItems(parsed.items);
      setPagination(parsed.pagination);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load(page);
  }, [page, load]);

  return (
    <Screen scroll={false}>
      <PageHeader title="Library" subtitle="Videos and PDFs by unit" />
      {loading ? (
        <LoadingSpinner />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {items.length === 0 ? (
            <Text style={styles.empty}>No library units available.</Text>
          ) : (
            <View style={styles.grid}>
              {items.map((item) => (
                <UnitHeroCard
                  key={item.id}
                  unit={item}
                  compact
                  style={{ width: cardWidth, height: cardHeight }}
                  onPress={() => router.push(libraryUnitHref(item.id, item.unitName))}
                />
              ))}
            </View>
          )}
          <ListPagination pagination={pagination} onPageChange={setPage} />
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SCREEN_EDGE_PADDING,
    paddingBottom: 24,
    flexGrow: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  empty: {
    fontSize: 13,
    color: colors.gray500,
    textAlign: 'center',
    paddingTop: 24,
  },
});
