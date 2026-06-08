import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { TextField } from '@/components/ui/TextField';
import { colors } from '@/constants/theme';

type Props = {
  visible: boolean;
  loading: boolean;
  error: string;
  success: boolean;
  onClose: () => void;
  onSubmit: (code: string) => void;
};

export function UpgradePremiumModal({ visible, loading, error, success, onClose, onSubmit }: Props) {
  const [code, setCode] = useState('');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>Upgrade to Premium</Text>
          <Text style={styles.sub}>Enter your 12-character book code</Text>
          {success ? (
            <Text style={styles.success}>Premium activated!</Text>
          ) : (
            <>
              <TextField
                value={code}
                onChangeText={(t) => setCode(t.toUpperCase())}
                placeholder="ABCD1234EFGH"
                maxLength={12}
                autoCapitalize="characters"
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <PrimaryButton
                title="Upgrade"
                loading={loading}
                onPress={() => onSubmit(code)}
              />
            </>
          )}
          <Pressable onPress={onClose} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  sheet: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.gray900 },
  sub: { fontSize: 13, color: colors.gray500, marginTop: 4, marginBottom: 16 },
  error: { fontSize: 12, color: colors.red500, marginBottom: 8 },
  success: { fontSize: 14, color: colors.emerald600, fontWeight: '600', marginVertical: 12 },
  cancel: { marginTop: 12, alignItems: 'center' },
  cancelText: { fontSize: 14, color: colors.gray500 },
});
