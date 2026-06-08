import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { UnitItem } from '@/components/UnitCard';
import { UnitHeroCard } from '@/components/UnitHeroCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { unitQuestionsHref } from '@/lib/routes';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { ScreenEdge } from '@/components/ui/ScreenEdge';
import { useAuthStore } from '@/stores/auth';
import { useUpgradePremiumContext } from '@/contexts/UpgradePremiumContext';
import { listMyUnits } from '@/lib/units-api';
import { DEFAULT_PAGINATION, parseListResponse, type PaginationMeta } from '@/lib/pagination';

const GRID_GAP = 12;
const CARD_ASPECT = 220 / 260;

export default function UnitsScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth =
    (screenWidth - SCREEN_EDGE_PADDING * 2 - GRID_GAP) / 2;
  const cardHeight = cardWidth * CARD_ASPECT;
  const isPremium = useAuthStore((s) => s.user?.membershipType === 'premium');
  const premium = useUpgradePremiumContext();
  const [units, setUnits] = useState<UnitItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const loadingMoreRef = useRef(false);

  const fetchPage = useCallback(async (page: number, mode: 'reset' | 'append') => {
    if (mode === 'append') {
      if (loadingMoreRef.current) return;
      loadingMoreRef.current = true;
      setLoadingMore(true);
    } else if (page === 1) {
      setLoading(true);
    }

    setError('');
    try {
      const res = await listMyUnits(page);
      if (res.status === 'success' && res.data) {
        const parsed = parseListResponse<UnitItem>(
          res.data as Record<string, unknown>,
          'units',
          page,
        );
        setPagination(parsed.pagination);
        setUnits((prev) =>
          mode === 'append' ? [...prev, ...parsed.items] : parsed.items,
        );
      } else {
        setError(res.message || 'Failed to load units');
        if (mode === 'reset') setUnits([]);
      }
    } catch {
      setError('Failed to load units');
      if (mode === 'reset') setUnits([]);
    } finally {
      if (mode === 'append') {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      } else {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchPage(1, 'reset');
  }, [fetchPage]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void fetchPage(1, 'reset');
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (loading || refreshing || loadingMore || !pagination.hasMore) return;
    void fetchPage(pagination.page + 1, 'append');
  }, [loading, refreshing, loadingMore, pagination, fetchPage]);

  const openUnit = useCallback(
    (item: UnitItem) => {
      if (item.accessType === 'premium' && !isPremium) {
        premium.openModal();
        return;
      }
      router.push(unitQuestionsHref(item.id, item.unitName, item.imageUrl ?? ''));
    },
    [isPremium, premium, router],
  );

  if (loading && units.length === 0) {
    return (
      <Screen>
        <LoadingSpinner full />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <PageHeader title="Study Units" subtitle="Select a unit to begin studying" />
      {error && units.length === 0 ? (
        <ScreenEdge>
          <Text style={styles.error}>{error}</Text>
        </ScreenEdge>
      ) : (
        <FlatList
          data={units}
          keyExtractor={(u) => u.id}
          numColumns={2}
          columnWrapperStyle={styles.column}
          renderItem={({ item }) => (
            <UnitHeroCard
              unit={item}
              compact
              style={{ width: cardWidth, height: cardHeight }}
              onPress={() => openUnit(item)}
            />
          )}
          ListEmptyComponent={
            !loading ? (
              <Text style={styles.empty}>
                {error || 'No units available.'}
              </Text>
            ) : null
          }
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footer}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : null
          }
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.35}
          initialNumToRender={12}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.red500, fontSize: 13, marginBottom: 8 },
  empty: { fontSize: 13, color: colors.gray500, textAlign: 'center', paddingTop: 24 },
  listContent: {
    paddingHorizontal: SCREEN_EDGE_PADDING,
    paddingBottom: 24,
    flexGrow: 1,
  },
  column: {
    justifyContent: 'space-between',
    marginBottom: GRID_GAP,
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
});
