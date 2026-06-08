import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Award,
  BookOpen,
  Calendar,
  Crown,
  GraduationCap,
  Mail,
  Target,
  TrendingUp,
} from 'lucide-react-native';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Screen } from '@/components/ui/Screen';
import { ScreenEdge } from '@/components/ui/ScreenEdge';
import { apiFetch, type UserData } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { colors } from '@/constants/theme';
import { formatExamDate } from '@/utils/examDisplay';

type ExamTypeItem = {
  id: string;
  examName: string;
  examQuestionCount: number;
  tags: string;
};

type UnitProgress = {
  unitId: string;
  unitName: string;
  questionsLearned: number;
  totalQuestions: number;
  completionPercent: number;
};

type ProfileExam = {
  id: string;
  unitName: string;
  difficulty: string;
  score: number | null;
  status: string;
  submittedAt: string | null;
  startedAt: string;
};

type UnitInsight = {
  unitId: string;
  unitName: string;
  label: string;
  metric: number;
};

type LearningProfile = {
  summary: {
    unitsCompleted: number;
    unitsInProgress: number;
    questionsLearned: number;
    totalExams: number;
    submittedExams: number;
    activeExams: number;
    averageExamScore: number | null;
    examAccuracyPercent: number | null;
  };
  completedUnits: UnitProgress[];
  inProgressUnits: UnitProgress[];
  exams: ProfileExam[];
  strengths: UnitInsight[];
  weaknesses: UnitInsight[];
};

function userInitials(name: string | undefined) {
  return (name ?? 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

function formatMemberSince(iso: string | undefined) {
  if (!iso) return null;
  return formatExamDate(iso);
}

function membershipLabel(type: string | undefined) {
  return type === 'premium' ? 'Premium' : 'Standard';
}

export function ProfileScreen() {
  const storedUser = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserData | null>(storedUser);
  const [examTypes, setExamTypes] = useState<ExamTypeItem[]>([]);
  const [profile, setProfile] = useState<LearningProfile | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, etRes, learnRes] = await Promise.all([
        apiFetch<{ user: UserData }>('/auth/me'),
        apiFetch<{ examTypes: ExamTypeItem[] }>('/student-exam-types'),
        apiFetch<{ profile: LearningProfile }>('/profile/learning'),
      ]);

      if (meRes.status === 'success' && meRes.data?.user) {
        setUser(meRes.data.user);
        if (accessToken && refreshToken) {
          await setSession(accessToken, refreshToken, meRes.data.user);
        }
      }

      if (etRes.status === 'success' && etRes.data?.examTypes) {
        setExamTypes(etRes.data.examTypes);
      }

      if (learnRes.status === 'success' && learnRes.data?.profile) {
        setProfile(learnRes.data.profile);
      }
    } finally {
      setLoading(false);
    }
  }, [accessToken, refreshToken, setSession]);

  useEffect(() => {
    void load();
  }, [load]);

  const recentExams = useMemo(() => {
    if (!profile?.exams.length) return [];
    return [...profile.exams]
      .sort((a, b) => {
        const aTime = new Date(a.submittedAt ?? a.startedAt).getTime();
        const bTime = new Date(b.submittedAt ?? b.startedAt).getTime();
        return bTime - aTime;
      })
      .slice(0, 4);
  }, [profile?.exams]);

  const inProgressPreview = profile?.inProgressUnits.slice(0, 3) ?? [];

  if (loading) {
    return (
      <Screen>
        <LoadingSpinner full />
      </Screen>
    );
  }

  const summary = profile?.summary;
  const isPremium = user?.membershipType === 'premium';

  return (
    <Screen padded={false} contentFills={false}>
      <LinearGradient
        colors={[colors.primaryDark, '#1E3A8A', colors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.heroCircleA} pointerEvents="none" />
        <View style={styles.heroCircleB} pointerEvents="none" />
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{userInitials(user?.name)}</Text>
        </View>
        <Text style={styles.heroName}>{user?.name ?? 'Student'}</Text>
        <Text style={styles.heroEmail}>{user?.email ?? '—'}</Text>
        <View style={[styles.membershipPill, isPremium && styles.membershipPremium]}>
          {isPremium ? <Crown size={12} color="#FCD34D" /> : null}
          <Text style={[styles.membershipText, isPremium && styles.membershipTextPremium]}>
            {membershipLabel(user?.membershipType)}
          </Text>
        </View>
      </LinearGradient>

      <ScreenEdge style={styles.body}>
        {summary ? (
          <View style={styles.statsGrid}>
            <StatCard
              icon={<BookOpen size={18} color={colors.primary} />}
              value={String(summary.questionsLearned)}
              label="Questions learned"
              tint={colors.primaryLight3}
            />
            <StatCard
              icon={<Target size={18} color={colors.emerald600} />}
              value={String(summary.unitsCompleted)}
              label="Units completed"
              tint="rgba(16, 185, 129, 0.12)"
            />
            <StatCard
              icon={<GraduationCap size={18} color="#7C3AED" />}
              value={String(summary.submittedExams)}
              label="Exams submitted"
              tint="rgba(124, 58, 237, 0.1)"
            />
            <StatCard
              icon={<TrendingUp size={18} color="#D97706" />}
              value={
                summary.averageExamScore != null
                  ? `${Math.round(summary.averageExamScore)}%`
                  : '—'
              }
              label="Avg exam score"
              tint="rgba(217, 119, 6, 0.1)"
            />
          </View>
        ) : null}

        <Section title="Account">
          <DetailRow
            icon={<Mail size={16} color={colors.primary} />}
            label="Email"
            value={user?.email ?? '—'}
          />
          <DetailRow
            icon={<Crown size={16} color={colors.primary} />}
            label="Membership"
            value={membershipLabel(user?.membershipType)}
            highlight={isPremium}
          />
          {formatMemberSince(user?.createdAt) ? (
            <DetailRow
              icon={<Calendar size={16} color={colors.primary} />}
              label="Member since"
              value={formatMemberSince(user?.createdAt)!}
            />
          ) : null}
          {summary ? (
            <DetailRow
              icon={<Award size={16} color={colors.primary} />}
              label="Exam accuracy"
              value={
                summary.examAccuracyPercent != null
                  ? `${summary.examAccuracyPercent}%`
                  : 'Not enough data'
              }
            />
          ) : null}
        </Section>

        <Section title="Exam programs">
          {examTypes.length === 0 ? (
            <Text style={styles.empty}>No exam programs selected yet.</Text>
          ) : (
            <View style={styles.programList}>
              {examTypes.map((et) => (
                <View key={et.id} style={styles.programCard}>
                  <Text style={styles.programName}>{et.examName}</Text>
                  <Text style={styles.programMeta}>
                    {et.examQuestionCount} questions per exam
                  </Text>
                </View>
              ))}
            </View>
          )}
        </Section>

        {inProgressPreview.length > 0 ? (
          <Section title="Units in progress">
            {inProgressPreview.map((unit) => (
              <View key={unit.unitId} style={styles.progressCard}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressName} numberOfLines={1}>
                    {unit.unitName}
                  </Text>
                  <Text style={styles.progressPct}>{unit.completionPercent}%</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[styles.progressFill, { width: `${unit.completionPercent}%` }]}
                  />
                </View>
                <Text style={styles.progressMeta}>
                  {unit.questionsLearned} of {unit.totalQuestions} questions
                </Text>
              </View>
            ))}
          </Section>
        ) : null}

        {recentExams.length > 0 ? (
          <Section title="Recent exams">
            {recentExams.map((exam) => (
              <View key={exam.id} style={styles.examRow}>
                <View style={styles.examRowMain}>
                  <Text style={styles.examUnit} numberOfLines={1}>
                    {exam.unitName}
                  </Text>
                  <Text style={styles.examMeta}>
                    {exam.difficulty} ·{' '}
                    {formatExamDate(exam.submittedAt ?? exam.startedAt) ?? '—'}
                  </Text>
                </View>
                <Text style={styles.examScore}>
                  {exam.status === 'submitted' && exam.score != null
                    ? `${Math.round(exam.score)}%`
                    : exam.status}
                </Text>
              </View>
            ))}
          </Section>
        ) : null}

        {profile && (profile.strengths.length > 0 || profile.weaknesses.length > 0) ? (
          <View style={styles.insightRow}>
            {profile.strengths.length > 0 ? (
              <View style={[styles.insightCard, styles.insightStrength]}>
                <Text style={styles.insightTitle}>Strengths</Text>
                {profile.strengths.slice(0, 3).map((item) => (
                  <Text key={item.unitId} style={styles.insightItem} numberOfLines={2}>
                    · {item.unitName}: {item.label}
                  </Text>
                ))}
              </View>
            ) : null}
            {profile.weaknesses.length > 0 ? (
              <View style={[styles.insightCard, styles.insightWeak]}>
                <Text style={styles.insightTitle}>Focus areas</Text>
                {profile.weaknesses.slice(0, 3).map((item) => (
                  <Text key={item.unitId} style={styles.insightItem} numberOfLines={2}>
                    · {item.unitName}: {item.label}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </ScreenEdge>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function StatCard({
  icon,
  value,
  label,
  tint,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  tint: string;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: tint }]}>
      <View style={styles.statIconWrap}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>{icon}</View>
      <View style={styles.detailBody}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={[styles.detailValue, highlight && styles.detailValueHighlight]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingTop: 28,
    paddingBottom: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroCircleA: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -40,
    right: -30,
  },
  heroCircleB: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: 10,
    left: -20,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  avatarText: { fontSize: 24, fontWeight: '800', color: colors.primaryDark },
  heroName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.white,
    textAlign: 'center',
  },
  heroEmail: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
    textAlign: 'center',
  },
  membershipPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  membershipPremium: {
    backgroundColor: 'rgba(252, 211, 77, 0.2)',
    borderColor: 'rgba(252, 211, 77, 0.45)',
  },
  membershipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  membershipTextPremium: { color: '#FDE68A' },
  body: { paddingTop: 16, paddingBottom: 24 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.primaryLight2,
  },
  statIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.gray900 },
  statLabel: { fontSize: 11, fontWeight: '500', color: colors.gray500, marginTop: 2 },
  section: { marginBottom: 18 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 2,
  },
  sectionCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.gray100,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray50,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryLight3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailBody: { flex: 1, minWidth: 0 },
  detailLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
    marginTop: 2,
  },
  detailValueHighlight: { color: colors.primaryDark },
  empty: { fontSize: 13, color: colors.gray500, padding: 12 },
  programList: { gap: 0 },
  programCard: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray50,
  },
  programName: { fontSize: 14, fontWeight: '700', color: colors.gray900 },
  programMeta: { fontSize: 12, color: colors.gray500, marginTop: 2 },
  progressCard: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray50,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  progressName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray900,
    textTransform: 'capitalize',
  },
  progressPct: { fontSize: 13, fontWeight: '800', color: colors.primary },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gray100,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  progressMeta: { fontSize: 11, color: colors.gray500, marginTop: 6 },
  examRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray50,
  },
  examRowMain: { flex: 1, minWidth: 0 },
  examUnit: { fontSize: 14, fontWeight: '600', color: colors.gray900, textTransform: 'capitalize' },
  examMeta: { fontSize: 11, color: colors.gray500, marginTop: 2, textTransform: 'capitalize' },
  examScore: { fontSize: 16, fontWeight: '800', color: colors.primaryDark },
  insightRow: { gap: 10, marginBottom: 8 },
  insightCard: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  insightStrength: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  insightWeak: {
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    borderColor: 'rgba(251, 191, 36, 0.25)',
  },
  insightTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.gray800,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  insightItem: { fontSize: 12, lineHeight: 18, color: colors.gray700, marginBottom: 4 },
});
