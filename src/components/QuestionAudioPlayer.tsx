import { Audio, type AVPlaybackStatus } from 'expo-av';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Pause, Play, Volume2 } from 'lucide-react-native';
import { colors } from '@/constants/theme';

type Props = {
  src: string | null;
  questionIndex: number;
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function durationFromStatus(status: AVPlaybackStatus): number {
  if (!status.isLoaded) return 0;
  return (status.durationMillis ?? 0) / 1000;
}

export function QuestionAudioPlayer({ src, questionIndex }: Props) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(false);
  const [preparing, setPreparing] = useState(false);

  const onPlaybackStatus = useCallback((status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    setPosition(status.positionMillis / 1000);
    const total = durationFromStatus(status);
    if (total > 0) setDuration(total);
    setIsPlaying(status.isPlaying);
    if (status.didJustFinish) {
      setIsPlaying(false);
      setPosition(0);
    }
  }, []);

  const unload = useCallback(async () => {
    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
    setIsPlaying(false);
    setPosition(0);
    setDuration(0);
  }, []);

  useEffect(() => {
    if (!src) {
      void unload();
      return;
    }

    let cancelled = false;

    async function prepare() {
      setPreparing(true);
      setPosition(0);
      setDuration(0);
      setIsPlaying(false);
      await unload();

      try {
        await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
        const { sound } = await Audio.Sound.createAsync(
          { uri: src },
          { shouldPlay: false },
          onPlaybackStatus,
        );
        if (cancelled) {
          await sound.unloadAsync();
          return;
        }
        soundRef.current = sound;
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          const total = durationFromStatus(status);
          if (total > 0) setDuration(total);
        }
      } catch {
        if (!cancelled) setDuration(0);
      } finally {
        if (!cancelled) setPreparing(false);
      }
    }

    void prepare();

    return () => {
      cancelled = true;
      void unload();
    };
  }, [src, unload, onPlaybackStatus]);

  async function togglePlay() {
    if (!src || preparing) return;
    const sound = soundRef.current;
    if (!sound) return;

    setLoading(true);
    try {
      const status = await sound.getStatusAsync();
      if (!status.isLoaded) return;
      if (status.isPlaying) {
        await sound.pauseAsync();
        setIsPlaying(false);
      } else {
        await sound.playAsync();
        setIsPlaying(true);
      }
    } finally {
      setLoading(false);
    }
  }

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  if (!src) {
    return (
      <View style={styles.placeholderRow}>
        <View style={styles.placeholderIcon}>
          <Volume2 size={18} color={colors.gray400} />
        </View>
        <Text style={styles.placeholderText}>No audio available</Text>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => void togglePlay()}
        disabled={loading || preparing}
        style={[styles.playBtn, (loading || preparing) && styles.playBtnDisabled]}
      >
        {isPlaying ? (
          <Pause size={18} color="#fff" />
        ) : (
          <Play size={18} color="#fff" style={{ marginLeft: 2 }} />
        )}
      </Pressable>
      <View style={styles.trackWrap}>
        <Text style={styles.trackTitle} numberOfLines={1}>
          Audio for Question {questionIndex + 1}
        </Text>
        <View style={styles.track}>
          <View style={[styles.trackFill, { width: `${progress}%` }]} />
        </View>
        <View style={styles.times}>
          <Text style={styles.time}>{formatTime(position)}</Text>
          <Text style={styles.time}>
            {preparing ? '…' : formatTime(duration)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnDisabled: { opacity: 0.6 },
  trackWrap: { flex: 1, minWidth: 0 },
  trackTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.gray700,
    marginBottom: 6,
  },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.gray100,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  time: { fontSize: 10, color: colors.gray400 },
  placeholderRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  placeholderIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { fontSize: 12, color: colors.gray400, fontStyle: 'italic' },
});
