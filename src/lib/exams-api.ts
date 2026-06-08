import { apiFetch } from '@/lib/api';
import { parseListResponse } from '@/lib/pagination';
import type { ExamListItem } from '@/utils/examDisplay';

const EXAMS_PAGE_SIZE = 12;
const EXAMS_FETCH_ALL_LIMIT = 100;

export type ExamsListResponse = {
  exams: ExamListItem[];
  pagination: { page: number; limit: number; total: number; hasMore: boolean };
};

export async function listExams(page: number, limit = EXAMS_PAGE_SIZE) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiFetch<ExamsListResponse>(`/exams?${params.toString()}`);
}

/** Loads every page (for dashboard previews). */
export async function fetchAllExams(): Promise<ExamListItem[]> {
  const all: ExamListItem[] = [];
  let page = 1;

  for (;;) {
    const res = await listExams(page, EXAMS_FETCH_ALL_LIMIT);
    if (res.status !== 'success' || !res.data) break;

    const parsed = parseListResponse<ExamListItem>(
      res.data as Record<string, unknown>,
      'exams',
      page,
    );
    all.push(...parsed.items);
    if (!parsed.pagination.hasMore) break;
    page += 1;
  }

  return all;
}

export { EXAMS_PAGE_SIZE };
