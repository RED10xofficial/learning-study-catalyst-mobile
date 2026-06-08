import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ExamListCard } from '@/components/ExamListCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { fetchAllMyUnits } from '@/lib/units-api';
import { listExams } from '@/lib/exams-api';
import { examHref, examResultHref } from '@/lib/routes';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { DEFAULT_PAGINATION, parseListResponse, type PaginationMeta } from '@/lib/pagination';
import type { ExamListItem } from '@/utils/examDisplay';

type UnitMeta = {
  name: string;
  imageUrl: string | null;
};

type ExamRow = ExamListItem & {
  correctAnswers: number | null;
};

export default function MyExamsScreen() {
  const router = useRouter();
  const [exams, setExams] = useState<ExamRow[]>([]);
  const [units, setUnits] = useState<Record<string, UnitMeta>>({});
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const loadingMoreRef = useRef(false);
  const unitsLoadedRef = useRef(false);

  const loadUnits = useCallback(async () => {
    const unitList = await fetchAllMyUnits();
    if (unitList.length === 0) return;

    const map: Record<string, UnitMeta> = {};
    unitList.forEach((u) => {
      map[u.id] = { name: u.unitName, imageUrl: u.imageUrl };
    });
    setUnits(map);
    unitsLoadedRef.current = true;
  }, []);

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
      if (!unitsLoadedRef.current) {
        await loadUnits();
      }

      const res = await listExams(page);
      if (res.status === 'success' && res.data) {
        const parsed = parseListResponse<ExamRow>(
          res.data as Record<string, unknown>,
          'exams',
          page,
        );
        setPagination(parsed.pagination);
        setExams((prev) =>
          mode === 'append' ? [...prev, ...parsed.items] : parsed.items,
        );
      } else {
        setError(res.message || 'Failed to load exams');
        if (mode === 'reset') setExams([]);
      }
    } catch {
      setError('Failed to load exams');
      if (mode === 'reset') setExams([]);
    } finally {
      if (mode === 'append') {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      } else {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [loadUnits]);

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

  const openExam = useCallback(
    (item: ExamRow) => {
      if (item.status === 'active') {
        router.push(examHref(item.id));
      } else if (item.status === 'submitted') {
        router.push(examResultHref(item.id));
      }
    },
    [router],
  );

  if (loading && exams.length === 0) {
    return (
      <Screen>
        <LoadingSpinner full />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <PageHeader eyebrow="History" title="My Exams" />
      <FlatList
        data={exams}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => {
          const unit = units[item.unitId];
          return (
            <ExamListCard
              exam={item}
              unitName={unit?.name ?? 'Unit'}
              unitImageUrl={unit?.imageUrl ?? null}
              onPress={() => openExam(item)}
            />
          );
        }}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.empty}>{error || 'No exams yet'}</Text>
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SCREEN_EDGE_PADDING,
    paddingBottom: 24,
    flexGrow: 1,
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  empty: { textAlign: 'center', color: colors.gray400, marginTop: 24 },
});
