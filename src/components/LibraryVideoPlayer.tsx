import { Audio, ResizeMode, Video } from 'expo-av';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiFetch } from '@/lib/api';
import {
  getLibraryVideoPlaybackPath,
  getLibraryVideoStreamSrc,
  type LibraryVideoPlaybackResponse,
} from '@/lib/library-video';
import { colors } from '@/constants/theme';

function extractYoutubeId(url: string): string | null {
  const m = url.match(/(?:embed\/|v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m?.[1] ?? null;
}

type Props = { videoId: string; isYoutube: boolean };

export function LibraryVideoPlayer({ videoId, isYoutube }: Props) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const videoRef = useRef<Video>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [streamSrc, setStreamSrc] = useState<string | null>(null);
  const [youtubeId, setYoutubeId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);

  const headerSpace = insets.top + 62;
  const availableHeight = screenHeight - headerSpace - insets.bottom;
  const playerWidth = screenWidth;
  const playerHeight = Math.min(availableHeight, Math.round((playerWidth * 9) / 16));

  useEffect(() => {
    void Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      setEmbedUrl(null);
      setStreamSrc(null);
      setYoutubeId(null);
      setPlaying(true);
      try {
        const res = await apiFetch<LibraryVideoPlaybackResponse>(
          getLibraryVideoPlaybackPath(videoId),
        );
        if (cancelled) return;
        if (res.status !== 'success' || !res.data?.playback) {
          setError(res.message || 'Failed to load video');
          return;
        }
        const playback = res.data.playback;
        if (playback.kind === 'youtube') {
          setEmbedUrl(playback.embedUrl);
          setYoutubeId(extractYoutubeId(playback.embedUrl));
        } else {
          setStreamSrc(getLibraryVideoStreamSrc(videoId, playback.streamToken));
        }
      } catch {
        if (!cancelled) setError('Failed to load video');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [videoId]);

  if (loading) {
    return (
      <View style={[styles.center, { minHeight: playerHeight }]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Loading video…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { minHeight: playerHeight }]}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  if (youtubeId || (isYoutube && embedUrl)) {
    return (
      <View style={[styles.playerWrap, { height: playerHeight }]}>
        <YoutubePlayer
          height={playerHeight}
          width={playerWidth}
          play={playing}
          videoId={youtubeId ?? ''}
          onChangeState={(state) => {
            if (state === 'ended') setPlaying(false);
          }}
          webViewProps={{
            allowsFullscreenVideo: true,
            allowsInlineMediaPlayback: true,
            mediaPlaybackRequiresUserAction: false,
          }}
          initialPlayerParams={{
            preventFullScreen: false,
            modestbranding: true,
          }}
        />
      </View>
    );
  }

  if (streamSrc) {
    return (
      <View style={styles.fileWrap}>
        <Video
          ref={videoRef}
          source={{ uri: streamSrc }}
          style={styles.fileVideo}
          useNativeControls
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay
          isLooping={false}
          onLoad={() => {
            void videoRef.current?.playAsync();
          }}
          onError={() => setError('Unable to play this video')}
        />
      </View>
    );
  }

  return (
    <View style={[styles.center, { minHeight: playerHeight }]}>
      <Text style={styles.error}>Video unavailable</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: colors.gray400,
  },
  playerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  fileWrap: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
  },
  fileVideo: {
    width: '100%',
    flex: 1,
    backgroundColor: '#000',
  },
  error: {
    color: '#e5e7eb',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
