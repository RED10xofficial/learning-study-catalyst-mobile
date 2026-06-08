export const PAGE_SIZE = 10;

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  hasMore: false,
};

export function parseListResponse<T>(
  data: Record<string, unknown> | null | undefined,
  itemsKey: string,
  page: number,
): { items: T[]; pagination: PaginationMeta } {
  if (!data) {
    return { items: [], pagination: { ...DEFAULT_PAGINATION } };
  }

  const items = (data[itemsKey] as T[] | undefined) ?? [];
  const meta = data.pagination as PaginationMeta | undefined;

  if (
    meta &&
    typeof meta.total === 'number' &&
    typeof meta.limit === 'number' &&
    typeof meta.hasMore === 'boolean'
  ) {
    return {
      items,
      pagination: {
        page: meta.page ?? page,
        limit: meta.limit,
        total: meta.total,
        hasMore: meta.hasMore,
      },
    };
  }

  const limit = PAGE_SIZE;
  const hasMore = items.length >= limit;
  const total = hasMore ? page * limit + 1 : (page - 1) * limit + items.length;

  return { items, pagination: { page, limit, total, hasMore } };
}

export function shouldShowPagination(pagination: PaginationMeta): boolean {
  return pagination.total > pagination.limit || pagination.hasMore;
}
