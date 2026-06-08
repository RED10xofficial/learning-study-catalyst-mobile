import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AuthLayout, AuthTitle } from '@/components/AuthLayout';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { TextField } from '@/components/ui/TextField';
import { apiFetch, type RegisterResponse } from '@/lib/api';
import { ROUTES } from '@/lib/routes';
import { colors } from '@/constants/theme';

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'Uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { label: 'Number', test: (p: string) => /[0-9]/.test(p) },
  { label: 'Special character', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

type ExamType = { id: string; examName: string };

export default function RegisterScreen() {
  const router = useRouter();
  const { activationcode } = useLocalSearchParams<{ activationcode?: string }>();
  const prefillCode = (activationcode ?? '').toString().toUpperCase();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bookCode, setBookCode] = useState(prefillCode);
  const [examTypes, setExamTypes] = useState<ExamType[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    apiFetch<{ examTypes: ExamType[] }>('/auth/exam-types').then((res) => {
      if (res.status === 'success' && res.data?.examTypes) {
        setExamTypes(res.data.examTypes);
      }
    });
  }, []);

  function toggleExam(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleRegister() {
    setErrorMsg('');
    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg('Full name is required (min 2 characters).');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMsg('Valid email is required.');
      return;
    }
    const failedRule = PASSWORD_RULES.find((r) => !r.test(password));
    if (failedRule) {
      setErrorMsg(failedRule.label);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (examTypes.length > 0 && selectedIds.length === 0) {
      setErrorMsg('Please select at least one exam type.');
      return;
    }

    setLoading(true);
    try {
      const body: Record<string, string | string[]> = {
        name: name.trim(),
        email: email.trim(),
        password,
      };
      if (phone.trim()) body.phone = phone.trim();
      if (bookCode.trim()) body.bookCode = bookCode.trim().toUpperCase();
      if (selectedIds.length) body.examTypeIds = selectedIds;

      const res: RegisterResponse = await apiFetch('/auth/register', { method: 'POST', body });
      if (res.status === 'success') {
        setSuccessMsg('Account created! Redirecting to login…');
        setTimeout(() => router.replace(ROUTES.LOGIN), 1500);
      } else {
        const errs = res.errors;
        if (errs && typeof errs === 'object' && !Array.isArray(errs)) {
          setErrorMsg(Object.values(errs).flat().join(' '));
        } else {
          setErrorMsg(res.message || 'Registration failed.');
        }
      }
    } catch {
      setErrorMsg('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <AuthLayout>
        <AuthTitle title="Create an account" subtitle="Fill in the details below to get started" />
        {successMsg ? (
          <Text style={styles.success}>{successMsg}</Text>
        ) : (
          <>
            <TextField label="Full name *" value={name} onChangeText={setName} />
            <TextField label="Email *" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <TextField label="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <TextField label="Password *" value={password} onChangeText={setPassword} secureTextEntry />
            <TextField label="Confirm password *" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
            <Text style={styles.label}>Exam types *</Text>
            {examTypes.map((et) => (
              <Pressable key={et.id} onPress={() => toggleExam(et.id)} style={styles.chip}>
                <View style={[styles.checkbox, selectedIds.includes(et.id) && styles.checkboxOn]} />
                <Text style={styles.chipText}>{et.examName}</Text>
              </Pressable>
            ))}
            <TextField
              label="Book code (optional)"
              value={bookCode}
              onChangeText={(t) => !prefillCode && setBookCode(t.toUpperCase())}
              editable={!prefillCode}
              autoCapitalize="characters"
            />
            {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
            <PrimaryButton title="Create account" onPress={handleRegister} loading={loading} />
          </>
        )}
        <Link href={ROUTES.LOGIN} asChild>
          <Pressable style={styles.footer}>
            <Text style={styles.footerText}>
              Already have an account? <Text style={styles.link}>Sign in</Text>
            </Text>
          </Pressable>
        </Link>
      </AuthLayout>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 8, color: colors.gray800 },
  chip: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 2, borderColor: colors.gray200 },
  checkboxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, color: colors.gray700 },
  error: { fontSize: 12, color: colors.red500, marginBottom: 8 },
  success: { fontSize: 14, color: colors.emerald600, marginBottom: 16 },
  footer: { marginTop: 24, alignItems: 'center' },
  footerText: { fontSize: 14, color: colors.gray500 },
  link: { fontWeight: '600', color: colors.gray900 },
});
