import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { AuthLayout, AuthTitle } from '@/components/AuthLayout';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { TextField } from '@/components/ui/TextField';
import { forgotPasswordApi } from '@/lib/api';
import { ROUTES } from '@/lib/routes';
import { colors } from '@/constants/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await forgotPasswordApi(email);
      if (res.status === 'success') {
        setSent(true);
      } else {
        setErrorMsg(res.message || 'Unable to send reset email.');
      }
    } catch {
      setErrorMsg('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <AuthTitle
        title="Forgot password"
        subtitle="Enter your email and we'll send you a reset link"
      />
      {sent ? (
        <Text style={styles.success}>
          If an account exists for that email, you'll receive reset instructions shortly.
        </Text>
      ) : (
        <>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
          <PrimaryButton title="Send reset link" onPress={handleSubmit} loading={loading} />
        </>
      )}
      <Link href={ROUTES.LOGIN} style={styles.back}>
        <Text style={styles.backText}>Back to sign in</Text>
      </Link>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  success: { fontSize: 14, color: colors.emerald600, lineHeight: 22, marginBottom: 16 },
  error: { fontSize: 12, color: colors.red500, marginBottom: 8 },
  back: { marginTop: 24, alignSelf: 'center' },
  backText: { fontSize: 14, fontWeight: '600', color: colors.primary },
});
