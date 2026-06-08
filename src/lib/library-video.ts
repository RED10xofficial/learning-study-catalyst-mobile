import { API_BASE_URL } from '@/lib/config';

export function getLibraryVideoViewUrl(videoId: string): string {
  return `${API_BASE_URL}/library-videos/${encodeURIComponent(videoId)}/view`;
}

export function getLibraryVideoStreamSrc(videoId: string, streamToken: string): string {
  const base = getLibraryVideoViewUrl(videoId);
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}stream_token=${encodeURIComponent(streamToken)}`;
}

export function getLibraryVideoPlaybackPath(videoId: string): string {
  return `/library-videos/${encodeURIComponent(videoId)}/playback`;
}

export type LibraryVideoPlayback =
  | { kind: 'youtube'; embedUrl: string }
  | { kind: 'file'; streamToken: string };

export type LibraryVideoPlaybackResponse = {
  playback: LibraryVideoPlayback;
};
