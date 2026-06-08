import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/constants/theme';

const SPLASH_LOGO = require('@/assets/images/splash-logo.png');
const SPLASH_DURATION_MS = 3_000;
const SPLASH_MAX_MS = 8_000;
const PROGRESS_TRACK_WIDTH = 260;

type Props = {
  appReady: boolean;
  onComplete: () => void;
};

export function AppSplash({ appReady, onComplete }: Props) {
  const insets = useSafeAreaInsets();
  const completedRef = useRef(false);
  const nativeSplashHiddenRef = useRef(false);
  const [animationDone, setAnimationDone] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);

  const scale = useSharedValue(1);
  const progress = useSharedValue(0);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [scale]);

  useEffect(() => {
    progress.value = withTiming(
      1,
      { duration: SPLASH_DURATION_MS, easing: Easing.linear },
      (finished) => {
        if (finished) runOnJS(setAnimationDone)(true);
      },
    );

    const start = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / SPLASH_DURATION_MS) * 100));
      setProgressPercent(pct);
      if (pct >= 100) clearInterval(tick);
    }, 40);

    const maxTimer = setTimeout(() => setAnimationDone(true), SPLASH_MAX_MS);

    return () => {
      clearInterval(tick);
      clearTimeout(maxTimer);
    };
  }, [progress]);

  useEffect(() => {
    if (!nativeSplashHiddenRef.current) {
      nativeSplashHiddenRef.current = true;
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!appReady || !animationDone || completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [appReady, animationDone, onComplete]);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    width: progress.value * PROGRESS_TRACK_WIDTH,
  }));

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.logoArea}>
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Image
            source={SPLASH_LOGO}
            style={styles.logo}
            contentFit="contain"
            transition={0}
          />
        </Animated.View>
      </View>

      <View style={[styles.progressSection, { paddingBottom: Math.max(insets.bottom, 24) + 16 }]}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, fillStyle]} />
        </View>
        <Text style={styles.progressLabel}>{progressPercent}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  logoArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  logoWrap: {
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  progressSection: {
    alignItems: 'center',
    width: PROGRESS_TRACK_WIDTH,
    alignSelf: 'center',
  },
  progressTrack: {
    width: PROGRESS_TRACK_WIDTH,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.gray200,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  progressLabel: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray600,
    letterSpacing: 0.3,
  },
});
