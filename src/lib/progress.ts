import { apiFetch } from '@/lib/api';
import { fetchAllMyUnits } from '@/lib/units-api';

export type ProgressSummaryRow = {
  unitId: string;
  totalQuestions: number;
  answeredCount: number;
  isComplete: boolean;
  lastAnsweredAt: string | null;
  completedAt: string | null;
};

export type EnrichedProgressItem = ProgressSummaryRow & {
  unitName: string;
  imageUrl: string | null;
  pct: number;
};

export function formatProgressDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function splitProgress(items: EnrichedProgressItem[]) {
  return {
    inProgress: items.filter((u) => u.answeredCount > 0 && !u.isComplete),
    completed: items.filter((u) => u.isComplete),
    started: items.filter((u) => u.answeredCount > 0),
  };
}

export async function fetchEnrichedProgress(): Promise<EnrichedProgressItem[]> {
  const [pRes, unitList] = await Promise.all([
    apiFetch<{ summary: ProgressSummaryRow[] }>('/progress/summary'),
    fetchAllMyUnits(),
  ]);

  const unitMeta = new Map(
    unitList.map((u) => [u.id, { unitName: u.unitName, imageUrl: u.imageUrl }]),
  );

  return (pRes.data?.summary ?? []).map((row) => {
    const meta = unitMeta.get(row.unitId);
    const pct =
      row.totalQuestions > 0
        ? Math.round((row.answeredCount / row.totalQuestions) * 100)
        : 0;
    return {
      ...row,
      lastAnsweredAt: row.lastAnsweredAt ?? null,
      completedAt: row.completedAt ?? null,
      unitName: meta?.unitName ?? 'Unit',
      imageUrl: meta?.imageUrl ?? null,
      pct,
    };
  });
}
