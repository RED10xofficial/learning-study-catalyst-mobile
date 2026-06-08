import type { LibraryVideo } from '@/lib/library-api';

export function getLibraryVideoThumbnailUri(video: LibraryVideo): string | null {
  if (video.thumbnailUrl) return video.thumbnailUrl;
  if (!video.isYoutube || !video.url) return null;
  const m = video.url.match(/(?:embed\/|v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (!m?.[1]) return null;
  return `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg`;
}
