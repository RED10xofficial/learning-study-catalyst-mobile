import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LearningSectionCarousel } from '@/components/LearningSectionCarousel';
import { LearningUnitCard } from '@/components/LearningUnitCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { ScreenEdge } from '@/components/ui/ScreenEdge';
import { colors } from '@/constants/theme';
import { fetchEnrichedProgress, splitProgress, type EnrichedProgressItem } from '@/lib/progress';
import { unitQuestionsHref } from '@/lib/routes';

export default function MyLearningScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [inProgress, setInProgress] = useState<EnrichedProgressItem[]>([]);
  const [completed, setCompleted] = useState<EnrichedProgressItem[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const items = await fetchEnrichedProgress();
      const { inProgress: active, completed: done } = splitProgress(items);
      setInProgress(active);
      setCompleted(done);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (loading) {
    return (
      <Screen>
        <LoadingSpinner full />
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader title="My Learning" subtitle="Track your progress across units" />
      <ScreenEdge>
        <Text style={styles.sectionTitle}>In Progress</Text>
        {inProgress.length === 0 ? (
          <Text style={styles.empty}>No units in progress.</Text>
        ) : (
          <View style={styles.list}>
            {inProgress.map((item) => (
              <LearningUnitCard
                key={item.unitId}
                item={item}
                onPress={() => router.push(unitQuestionsHref(item.unitId, item.unitName))}
              />
            ))}
          </View>
        )}
      </ScreenEdge>

      <LearningSectionCarousel
        title="Completed"
        items={completed}
        emptyText="No completed units yet."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 14,
  },
  list: {
    marginBottom: 8,
  },
  empty: {
    fontSize: 13,
    color: colors.gray500,
    marginBottom: 16,
  },
});
