import { useEffect } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { X, ZoomIn } from 'lucide-react-native';

const MIN_SCALE = 1;
const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;

type Props = {
  visible: boolean;
  uri: string;
  onClose: () => void;
  topInset?: number;
  bottomInset?: number;
  imageLabel?: string;
};

function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

/** Pinch/pan/double-tap zoom for Android (and fallback). */
function AndroidZoomImage({
  uri,
  width,
  height,
  imageLabel,
}: {
  uri: string;
  width: number;
  height: number;
  imageLabel: string;
}) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  useEffect(() => {
    scale.value = 1;
    savedScale.value = 1;
    translateX.value = 0;
    translateY.value = 0;
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
  }, [uri]);

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = clamp(savedScale.value * e.scale, MIN_SCALE, MAX_SCALE);
    })
    .onEnd(() => {
      if (scale.value <= MIN_SCALE) {
        scale.value = withSpring(1);
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        savedScale.value = 1;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      } else {
        savedScale.value = scale.value;
      }
    });

  const pan = Gesture.Pan()
    .minPointers(1)
    .maxPointers(1)
    .onUpdate((e) => {
      if (scale.value > 1) {
        translateX.value = savedTranslateX.value + e.translationX;
        translateY.value = savedTranslateY.value + e.translationY;
      }
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(300)
    .onEnd(() => {
      if (scale.value > 1) {
        scale.value = withSpring(1);
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        savedScale.value = 1;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      } else {
        scale.value = withSpring(DOUBLE_TAP_SCALE);
        savedScale.value = DOUBLE_TAP_SCALE;
      }
    });

  const gesture = Gesture.Simultaneous(pinch, pan, doubleTap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.gestureStage, { width, height }, animatedStyle]}>
        <Animated.Image
          source={{ uri }}
          style={styles.gestureImage}
          resizeMode="contain"
          accessibilityLabel={imageLabel}
        />
      </Animated.View>
    </GestureDetector>
  );
}

export function FullscreenZoomImage({
  visible,
  uri,
  onClose,
  topInset = 0,
  bottomInset = 0,
  imageLabel = 'Question image',
}: Props) {
  const { width, height } = useWindowDimensions();
  const imageWidth = width - 32;
  const imageHeight = Math.round(height * 0.72);

  if (!visible || !uri) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
    >
      <GestureHandlerRootView style={styles.root}>
        <View style={styles.overlay}>
          {Platform.OS === 'ios' ? (
            <ScrollView
              style={styles.zoomScroll}
              contentContainerStyle={styles.zoomScrollContent}
              maximumZoomScale={MAX_SCALE}
              minimumZoomScale={MIN_SCALE}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              centerContent
              bouncesZoom
            >
              <Image
                source={{ uri }}
                style={{ width: imageWidth, height: imageHeight }}
                resizeMode="contain"
                accessibilityLabel={imageLabel}
              />
            </ScrollView>
          ) : (
            <AndroidZoomImage
              uri={uri}
              width={width}
              height={height * 0.85}
              imageLabel={imageLabel}
            />
          )}

          <Pressable
            onPress={onClose}
            style={[styles.closeBtn, { top: topInset + 12 }]}
            accessibilityLabel="Close fullscreen image"
          >
            <X size={22} color="#fff" strokeWidth={2} />
          </Pressable>

          <View style={[styles.hint, { bottom: Math.max(bottomInset, 24) }]}>
            <ZoomIn size={14} color="rgba(255,255,255,0.7)" />
            <Text style={styles.hintText}>
              {Platform.OS === 'ios'
                ? 'Pinch or double-tap to zoom'
                : 'Pinch, pan, or double-tap to zoom'}
            </Text>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
  },
  zoomScroll: { flex: 1 },
  zoomScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gestureStage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  gestureImage: {
    width: '100%',
    height: '100%',
  },
  closeBtn: {
    position: 'absolute',
    right: 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  hintText: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.75)',
  },
});
