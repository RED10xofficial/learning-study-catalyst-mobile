import { useCallback, useEffect, useMemo, useState } from 'react';
import { DashboardExamsGrid } from '@/components/DashboardExamsGrid';
import { DashboardLearningCarousel } from '@/components/DashboardLearningCarousel';
import { DashboardUnitsCarousel } from '@/components/DashboardUnitsCarousel';
import type { UnitItem } from '@/components/UnitCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { fetchAllExams } from '@/lib/exams-api';
import { fetchAllMyUnits } from '@/lib/units-api';
import { useAuthStore } from '@/stores/auth';
import { fetchEnrichedProgress, splitProgress, type EnrichedProgressItem } from '@/lib/progress';
import type { ExamListItem } from '@/utils/examDisplay';

const LEARNING_PREVIEW_LIMIT = 3;
const EXAMS_PREVIEW_LIMIT = 4;

export default function DashboardScreen() {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(true);
  const [units, setUnits] = useState<UnitItem[]>([]);
  const [inProgress, setInProgress] = useState<EnrichedProgressItem[]>([]);
  const [completed, setCompleted] = useState<EnrichedProgressItem[]>([]);
  const [exams, setExams] = useState<ExamListItem[]>([]);
  const [examUnitNames, setExamUnitNames] = useState<Record<string, string>>({});
  const [examUnitMeta, setExamUnitMeta] = useState<
    Record<string, { name: string; imageUrl: string | null }>
  >({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [unitList, progressItems, examList] = await Promise.all([
        fetchAllMyUnits(),
        fetchEnrichedProgress(),
        fetchAllExams(),
      ]);
      if (unitList.length > 0) {
        setUnits(unitList);
        const names: Record<string, string> = {};
        const meta: Record<string, { name: string; imageUrl: string | null }> = {};
        unitList.forEach((u) => {
          names[u.id] = u.unitName;
          meta[u.id] = { name: u.unitName, imageUrl: u.imageUrl };
        });
        setExamUnitNames(names);
        setExamUnitMeta(meta);
      }
      const { inProgress: active, completed: done } = splitProgress(progressItems);
      setInProgress(active);
      setCompleted(done);
      if (examList.length > 0) setExams(examList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const learningPreview = useMemo(
    () => [...inProgress, ...completed].slice(0, LEARNING_PREVIEW_LIMIT),
    [inProgress, completed],
  );

  const examsPreview = useMemo(() => exams.slice(0, EXAMS_PREVIEW_LIMIT), [exams]);

  const firstName = user?.name?.split(' ')[0] ?? '';

  if (loading) {
    return (
      <Screen>
        <LoadingSpinner full />
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back${firstName ? `, ${firstName}` : ''}`}
      />

      <DashboardLearningCarousel items={learningPreview} />

      <DashboardExamsGrid
        items={examsPreview}
        unitNames={examUnitNames}
        unitMeta={examUnitMeta}
      />

      <DashboardUnitsCarousel units={units} />
    </Screen>
  );
}
