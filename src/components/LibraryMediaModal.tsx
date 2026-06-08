import type { ReactNode } from 'react';
import { X } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/constants/theme';

type Variant = 'video' | 'pdf';

type Props = {
  visible: boolean;
  title: string;
  variant: Variant;
  onClose: () => void;
  children: ReactNode;
};

export function LibraryMediaModal({ visible, title, variant, onClose, children }: Props) {
  const insets = useSafeAreaInsets();
  const isVideo = variant === 'video';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <StatusBar style={isVideo ? 'light' : 'dark'} />
      <View style={[styles.root, isVideo ? styles.videoRoot : styles.pdfRoot]}>
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Pressable
            onPress={onClose}
            style={[styles.closeBtn, isVideo ? styles.closeBtnVideo : styles.closeBtnPdf]}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <X size={22} color={isVideo ? colors.white : colors.gray800} />
          </Pressable>
          <Text
            style={[styles.title, isVideo ? styles.titleVideo : styles.titlePdf]}
            numberOfLines={2}
          >
            {title}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={[styles.content, { paddingBottom: insets.bottom }]}>{children}</View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  videoRoot: {
    backgroundColor: '#000',
  },
  pdfRoot: {
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnVideo: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  closeBtnPdf: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primaryLight3,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  titleVideo: {
    color: colors.white,
  },
  titlePdf: {
    color: colors.gray900,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
  },
});
