import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { AuthLayout, AuthTitle } from '@/components/AuthLayout';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { TextField } from '@/components/ui/TextField';
import { resetPasswordApi } from '@/lib/api';
import { ROUTES } from '@/lib/routes';
import { colors } from '@/constants/theme';

export default function ResetPasswordScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit() {
    if (!token) {
      setErrorMsg('Invalid or missing reset token.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await resetPasswordApi(token, password);
      if (res.status === 'success') {
        router.replace({ pathname: '/(auth)/login', params: { reset: 'success' } });
      } else {
        setErrorMsg(res.message || 'Failed to reset password.');
      }
    } catch {
      setErrorMsg('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <AuthTitle title="Reset password" subtitle="Choose a new password for your account" />
      <TextField
        label="New password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        placeholder="Enter new password"
        right={
          <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eye}>
            {showPassword ? <EyeOff size={18} color={colors.gray400} /> : <Eye size={18} color={colors.gray400} />}
          </Pressable>
        }
      />
      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
      <PrimaryButton title="Update password" onPress={handleSubmit} loading={loading} />
      <Link href={ROUTES.LOGIN} style={styles.back}>
        <Text style={styles.backText}>Back to sign in</Text>
      </Link>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  eye: { position: 'absolute', right: 12, top: 12 },
  error: { fontSize: 12, color: colors.red500, marginBottom: 8 },
  back: { marginTop: 24, alignSelf: 'center' },
  backText: { fontSize: 14, fontWeight: '600', color: colors.primary },
});
