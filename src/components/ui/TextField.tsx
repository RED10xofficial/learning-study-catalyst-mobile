import { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '@/constants/theme';

type Props = TextInputProps & {
  label?: string;
  error?: string;
  right?: ReactNode;
};

export function TextField({ label, error, right, style, ...props }: Props) {
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.row}>
        <TextInput
          placeholderTextColor={colors.gray400}
          style={[styles.input, error && styles.inputError, style]}
          {...props}
        />
        {right}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', color: colors.gray800, marginBottom: 8 },
  row: { position: 'relative' },
  input: {
    backgroundColor: 'rgba(243,244,246,0.9)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.gray900,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputError: { borderColor: colors.red500 },
  error: { marginTop: 4, fontSize: 12, color: colors.red500 },
});
