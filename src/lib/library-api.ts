import { apiFetch } from '@/lib/api';
import { PAGE_SIZE } from '@/lib/pagination';

export interface LibraryUnit {
  id: string;
  unitName: string;
  unitSlug: string | null;
  imageUrl: string | null;
  examTypeId: string;
  tags: string;
  accessType: 'free' | 'premium';
  createdAt: string;
  updatedAt: string;
  libraryVideoCount: number;
  libraryPdfCount: number;
}

export interface LibraryVideo {
  id: string;
  unitId: string;
  title: string | null;
  isYoutube: boolean;
  url?: string;
  thumbnailUrl?: string | null;
  accessType: 'free' | 'premium';
  sequenceOrder: number | null;
  createdAt: string;
  updatedAt: string;
  unitName?: string;
}

export interface LibraryPdf {
  id: string;
  unitId: string;
  title: string | null;
  url?: string;
  accessType: 'free' | 'premium';
  sequenceOrder: number | null;
  createdAt: string;
  updatedAt: string;
  unitName?: string;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') q.set(key, String(value));
  }
  const s = q.toString();
  return s ? `?${s}` : '';
}

export async function listLibraryUnits(params?: {
  examTypeId?: string;
  page?: number;
  limit?: number;
}) {
  return apiFetch<{
    units: LibraryUnit[];
    pagination: { page: number; limit: number; total: number; hasMore: boolean };
  }>(
    `/units/library${buildQuery({
      examTypeId: params?.examTypeId,
      page: params?.page ?? 1,
      limit: params?.limit ?? PAGE_SIZE,
    })}`,
  );
}

export async function listLibraryVideos(params?: {
  unitId?: string;
  page?: number;
  limit?: number;
}) {
  return apiFetch<{
    libraryVideos: LibraryVideo[];
    pagination: { page: number; limit: number; total: number; hasMore: boolean };
  }>(
    `/library-videos${buildQuery({
      unitId: params?.unitId,
      page: params?.page ?? 1,
      limit: params?.limit ?? PAGE_SIZE,
    })}`,
  );
}

export async function listLibraryPdfs(params?: {
  unitId?: string;
  page?: number;
  limit?: number;
}) {
  return apiFetch<{
    libraryPdfs: LibraryPdf[];
    pagination: { page: number; limit: number; total: number; hasMore: boolean };
  }>(
    `/library-pdfs${buildQuery({
      unitId: params?.unitId,
      page: params?.page ?? 1,
      limit: params?.limit ?? PAGE_SIZE,
    })}`,
  );
}
