import { API_BASE_URL } from '@/lib/config';

export function getLibraryPdfViewUrl(pdfId: string): string {
  return `${API_BASE_URL}/library-pdfs/${encodeURIComponent(pdfId)}/view`;
}

export function libraryPdfDisplayTitle(title: string | null, unitName?: string): string {
  if (title?.trim()) return title.trim();
  if (unitName?.trim()) return unitName.trim();
  return 'PDF Document';
}
