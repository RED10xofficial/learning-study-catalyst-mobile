import { apiFetch } from '@/lib/api';
import type { UnitItem } from '@/components/UnitCard';
import { parseListResponse } from '@/lib/pagination';

const MY_UNITS_PAGE_SIZE = 12;
const MY_UNITS_FETCH_ALL_LIMIT = 100;

export type MyUnitsListResponse = {
  units: UnitItem[];
  pagination: { page: number; limit: number; total: number; hasMore: boolean };
};

export async function listMyUnits(page: number, limit = MY_UNITS_PAGE_SIZE) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiFetch<MyUnitsListResponse>(`/units/my-units?${params.toString()}`);
}

/** Loads every page (for dashboards and progress maps). */
export async function fetchAllMyUnits(): Promise<UnitItem[]> {
  const all: UnitItem[] = [];
  let page = 1;

  for (;;) {
    const res = await listMyUnits(page, MY_UNITS_FETCH_ALL_LIMIT);
    if (res.status !== 'success' || !res.data) break;

    const parsed = parseListResponse<UnitItem>(
      res.data as Record<string, unknown>,
      'units',
      page,
    );
    all.push(...parsed.items);
    if (!parsed.pagination.hasMore) break;
    page += 1;
  }

  return all;
}

export { MY_UNITS_PAGE_SIZE };
