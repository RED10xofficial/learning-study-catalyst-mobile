export type ExamListItem = {
  id: string;
  unitId: string;
  difficulty: string;
  status: string;
  score: number | null;
  startedAt: string;
  submittedAt: string | null;
};

export function formatExamDate(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function examAttendedDate(item: ExamListItem): string | null {
  const iso = item.submittedAt ?? (item.status === 'active' ? item.startedAt : null);
  if (!iso) return null;
  return formatExamDate(iso);
}
