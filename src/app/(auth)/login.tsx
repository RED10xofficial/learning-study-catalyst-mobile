import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Eye, EyeOff } from 'lucide-react-native';
import { AuthLayout, AuthTitle } from '@/components/AuthLayout';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { TextField } from '@/components/ui/TextField';
import { apiFetch, type LoginResponse, type MeResponse } from '@/lib/api';
import type { Href } from 'expo-router';
import { ROUTES } from '@/lib/routes';
import { useAuthStore } from '@/stores/auth';
import { colors } from '@/constants/theme';

const REMEMBER_EMAIL_KEY = 'studentRememberEmail';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ redirect?: string; reset?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (params.reset === 'success') {
      setSuccessMsg('Password updated. You can sign in with your new password.');
    }
    AsyncStorage.getItem(REMEMBER_EMAIL_KEY).then((saved) => {
      if (saved) setEmail(saved);
    });
  }, [params.reset]);

  async function handleLogin() {
    setErrorMsg('');
    setLoading(true);
    try {
      const res: LoginResponse = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (res.status !== 'success' || !res.data?.accessToken) {
        setErrorMsg(res.message || 'Login failed. Please try again.');
        return;
      }
      if (!res.data.refreshToken) {
        setErrorMsg(
          'Signed in on the server, but this API build does not support the mobile app yet. Deploy the latest backend (native auth with X-Client: native), or point EXPO_PUBLIC_API_BASE_URL at a local wrangler dev server.',
        );
        return;
      }
      const meRes: MeResponse = await apiFetch('/auth/me', { token: res.data.accessToken });
      if (meRes.status !== 'success' || !meRes.data?.user) {
        setErrorMsg('Could not verify account. Please try again.');
        return;
      }
      if (meRes.data.user.role !== 'student') {
        setErrorMsg('This portal is for students only. Please use the admin portal.');
        return;
      }
      await AsyncStorage.setItem(REMEMBER_EMAIL_KEY, email);

      const redirectParam = params.redirect;
      const redirectHref =
        typeof redirectParam === 'string' && redirectParam.startsWith('/')
          ? (redirectParam as Href)
          : undefined;

      // Root auth guard performs navigation after session is stored (avoids iOS double-replace race).
      useAuthStore.getState().setPostLoginHref(redirectHref ?? ROUTES.DASHBOARD);
      await useAuthStore.getState().setSession(
        res.data.accessToken,
        res.data.refreshToken,
        meRes.data.user,
      );
    } catch {
      setErrorMsg('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <AuthTitle
        title="Welcome Back"
        subtitle="Sign in to continue your medical studies, exams, and learning resources"
      />
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="Enter your email"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        placeholder="Enter your password"
        right={
          <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eye}>
            {showPassword ? <EyeOff size={18} color={colors.gray400} /> : <Eye size={18} color={colors.gray400} />}
          </Pressable>
        }
      />
      <Link href={ROUTES.FORGOT_PASSWORD} asChild>
        <Pressable style={styles.forgot}>
          <Text style={styles.forgotText}>Forgot password?</Text>
        </Pressable>
      </Link>
      {successMsg ? <Text style={styles.success}>{successMsg}</Text> : null}
      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
      <PrimaryButton title="Sign In" onPress={handleLogin} loading={loading} />
      <View style={styles.footer}>
        <Text style={styles.footerText}>Don't have an account? </Text>
        <Link href={ROUTES.REGISTER}>
          <Text style={styles.link}>Sign Up</Text>
        </Link>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  eye: { position: 'absolute', right: 12, top: 12 },
  forgot: { alignSelf: 'flex-end', marginBottom: 12 },
  forgotText: { fontSize: 14, fontWeight: '500', color: colors.primary },
  success: { fontSize: 12, color: colors.emerald600, marginBottom: 8 },
  error: { fontSize: 12, color: colors.red500, marginBottom: 8 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 14, color: colors.gray500 },
  link: { fontSize: 14, fontWeight: '600', color: colors.gray900 },
});
