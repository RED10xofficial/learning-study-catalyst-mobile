import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react-native';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Screen } from '@/components/ui/Screen';
import { ScreenEdge } from '@/components/ui/ScreenEdge';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { apiFetch } from '@/lib/api';
import { ROUTES } from '@/lib/routes';

type Exam = {
  id: string;
  score: number | null;
  totalQuestions: number;
  correctAnswers: number | null;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'active' | 'submitted' | 'abandoned';
};

type ExamQuestion = {
  id: string;
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correctAnswer: string | null;
  selectedAnswer: string | null;
  isCorrect: boolean;
  shortDescription: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  totalAttempts: number;
  correctAttempts: number;
  wrongAttempts: number;
};

type ExamOption = { key: string; text: string };

function optionsFor(q: ExamQuestion): ExamOption[] {
  return [
    { key: 'A', text: q.option1 },
    { key: 'B', text: q.option2 },
    { key: 'C', text: q.option3 },
    { key: 'D', text: q.option4 },
  ];
}

function optionRowStyle(q: ExamQuestion, opt: ExamOption) {
  if (opt.text === q.correctAnswer) return styles.optionRowCorrect;
  if (opt.text === q.selectedAnswer && !q.isCorrect) return styles.optionRowWrong;
  return null;
}

function optionBadgeStyle(q: ExamQuestion, opt: ExamOption) {
  if (opt.text === q.correctAnswer) return styles.optionBadgeCorrect;
  if (opt.text === q.selectedAnswer && !q.isCorrect) return styles.optionBadgeWrong;
  return styles.optionBadgeDefault;
}

function optionTextStyle(q: ExamQuestion, opt: ExamOption) {
  if (opt.text === q.correctAnswer) return styles.optionTextCorrect;
  if (opt.text === q.selectedAnswer && !q.isCorrect) return styles.optionTextWrong;
  return styles.optionTextDefault;
}

function formatStatValue(value: number, pad = false) {
  return pad ? String(value).padStart(2, '0') : String(value);
}

function ScoreHero({ score }: { score: number }) {
  return (
    <View style={styles.scoreHero}>
      <View style={styles.scoreRingOuter} />
      <View style={styles.scoreRingMiddle} />
      <View style={styles.scoreRingInner}>
        <Text style={styles.scoreHeroLabel}>Your Score</Text>
        <Text style={styles.scoreHeroValue}>
          {Math.round(score)}
          <Text style={styles.scoreHeroUnit}>%</Text>
        </Text>
      </View>
    </View>
  );
}

type StatCellProps = {
  value: string;
  label: string;
  dotColor: string;
  valueColor?: string;
};

function StatCell({ value, label, dotColor, valueColor }: StatCellProps) {
  return (
    <View style={styles.statCell}>
      <View style={styles.statValueRow}>
        <View style={[styles.statDot, { backgroundColor: dotColor }]} />
        <Text style={[styles.statValue, valueColor ? { color: valueColor } : null]}>
          {value}
        </Text>
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function ExamResultScreen() {
  const { examId } = useLocalSearchParams<{ examId: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);

  useEffect(() => {
    if (!examId) {
      setError('Exam not found.');
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const [examRes, qRes] = await Promise.all([
          apiFetch<{ exam: Exam }>(`/exams/${examId}`),
          apiFetch<{ questions: ExamQuestion[] }>(`/exams/${examId}/questions`),
        ]);

        if (examRes.status !== 'success' || !examRes.data?.exam) {
          setError(examRes.message || 'Failed to load exam.');
          return;
        }
        setExam(examRes.data.exam);

        if (qRes.status === 'success' && qRes.data?.questions) {
          setQuestions(qRes.data.questions);
        }
      } catch {
        setError('Something went wrong. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, [examId]);

  const displayScore = exam?.score ?? 0;
  const correctCount = exam?.correctAnswers ?? 0;
  const wrongCount = useMemo(() => {
    if (!exam) return 0;
    return exam.totalQuestions - correctCount;
  }, [exam, correctCount]);

  if (loading) {
    return (
      <Screen>
        <LoadingSpinner full />
      </Screen>
    );
  }

  if (error || !exam) {
    return (
      <Screen>
        <View style={styles.errorWrap}>
          <View style={styles.errorIcon}>
            <AlertCircle size={24} color={colors.red500} />
          </View>
          <Text style={styles.errorText}>{error || 'Failed to load exam.'}</Text>
          <Pressable onPress={() => router.replace(ROUTES.MY_EXAMS)}>
            <Text style={styles.errorLink}>Back to My Exams</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  return (
    <Screen contentFills={false} padded={false}>
      <View style={styles.heroSection}>
        <LinearGradient
          colors={[colors.primaryDark, '#0A1A42', colors.gray950]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroGradient}
        >
          <View style={[styles.heroCircle, styles.heroCircleA]} pointerEvents="none" />
          <View style={[styles.heroCircle, styles.heroCircleB]} pointerEvents="none" />
          <View style={[styles.heroCircle, styles.heroCircleC]} pointerEvents="none" />
          <ScoreHero score={displayScore} />
        </LinearGradient>

        <View style={styles.statsCard}>
          <View style={styles.statsGrid}>
            <StatCell
              value={`${Math.round(displayScore)}%`}
              label="Completion"
              dotColor={colors.primary}
            />
            <StatCell
              value={formatStatValue(exam.totalQuestions)}
              label="Total Question"
              dotColor={colors.primary}
            />
            <StatCell
              value={formatStatValue(correctCount, true)}
              label="Correct"
              dotColor={colors.emerald500}
              valueColor={colors.emerald600}
            />
            <StatCell
              value={formatStatValue(wrongCount, true)}
              label="Wrong"
              dotColor={colors.red500}
              valueColor={colors.red500}
            />
          </View>
        </View>
      </View>

      <ScreenEdge style={styles.breakdownSection}>
        <Text style={styles.sectionTitle}>Question Breakdown</Text>

        {questions.map((q, idx) => (
          <View key={q.id} style={styles.questionCard}>
            <View style={styles.questionHeader}>
              <View
                style={[
                  styles.questionStatusDot,
                  q.isCorrect ? styles.statusDotCorrect : styles.statusDotWrong,
                ]}
              />
              <View style={styles.questionHeaderMain}>
                <View style={styles.questionMetaRow}>
                  <Text style={styles.questionIndex}>Question {idx + 1}</Text>
                  <View style={styles.difficultyPill}>
                    <Text style={styles.difficultyText}>{q.difficulty}</Text>
                  </View>
                </View>
                <Text style={styles.questionText}>{q.question}</Text>
              </View>
              <View
                style={[
                  styles.questionResultIcon,
                  q.isCorrect ? styles.resultIconCorrect : styles.resultIconWrong,
                ]}
              >
                {q.isCorrect ? (
                  <CheckCircle size={18} color={colors.emerald500} />
                ) : (
                  <XCircle size={18} color={colors.red500} />
                )}
              </View>
            </View>

            <View style={styles.optionsBlock}>
              {optionsFor(q).map((opt) => (
                <View key={opt.key} style={[styles.optionRow, optionRowStyle(q, opt)]}>
                  <View style={[styles.optionBadge, optionBadgeStyle(q, opt)]}>
                    <Text
                      style={[
                        styles.optionBadgeText,
                        opt.text === q.correctAnswer ||
                        (opt.text === q.selectedAnswer && !q.isCorrect)
                          ? styles.optionBadgeTextOnColor
                          : styles.optionBadgeTextMuted,
                      ]}
                    >
                      {opt.key}
                    </Text>
                  </View>
                  <Text style={[styles.optionText, optionTextStyle(q, opt)]}>{opt.text}</Text>
                  {opt.text === q.correctAnswer ? (
                    <Text style={styles.optionTagCorrect}>Correct</Text>
                  ) : opt.text === q.selectedAnswer && !q.isCorrect ? (
                    <Text style={styles.optionTagWrong}>Your answer</Text>
                  ) : null}
                </View>
              ))}
            </View>

            <View style={styles.analyticsRow}>
              <Text style={styles.analyticsLabel}>
                Community · {q.totalAttempts} attempt{q.totalAttempts !== 1 ? 's' : ''}
              </Text>
              {q.totalAttempts > 0 ? (
                <View style={styles.analyticsStats}>
                  <Text style={styles.analyticsStat}>
                    <Text style={styles.analyticsMuted}>Correct </Text>
                    <Text style={styles.analyticsCorrect}>
                      {Math.round((q.correctAttempts / q.totalAttempts) * 100)}%
                    </Text>
                  </Text>
                  <Text style={styles.analyticsDot}>·</Text>
                  <Text style={styles.analyticsStat}>
                    <Text style={styles.analyticsMuted}>Wrong </Text>
                    <Text style={styles.analyticsWrong}>
                      {Math.round((q.wrongAttempts / q.totalAttempts) * 100)}%
                    </Text>
                  </Text>
                </View>
              ) : (
                <Text style={styles.analyticsEmpty}>No stats yet</Text>
              )}
            </View>
          </View>
        ))}

        <PrimaryButton
          title="Back to My Exams"
          onPress={() => router.replace(ROUTES.MY_EXAMS)}
          style={styles.footerBtn}
        />
      </ScreenEdge>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroSection: {
    position: 'relative',
    marginBottom: 8,
    paddingBottom: 88,
  },
  heroGradient: {
    paddingTop: 28,
    paddingBottom: 100,
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroCircle: {
    position: 'absolute',
    borderRadius: 9999,
    backgroundColor: 'rgba(48, 125, 255, 0.12)',
  },
  heroCircleA: {
    width: 200,
    height: 200,
    top: -60,
    right: -40,
  },
  heroCircleB: {
    width: 140,
    height: 140,
    top: 20,
    left: -50,
  },
  heroCircleC: {
    width: 100,
    height: 100,
    bottom: 10,
    right: 40,
    backgroundColor: 'rgba(48, 125, 255, 0.18)',
  },
  scoreHero: {
    width: 168,
    height: 168,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreRingOuter: {
    position: 'absolute',
    width: 168,
    height: 168,
    borderRadius: 84,
    borderWidth: 2,
    borderColor: 'rgba(48, 125, 255, 0.35)',
  },
  scoreRingMiddle: {
    position: 'absolute',
    width: 138,
    height: 138,
    borderRadius: 69,
    borderWidth: 2,
    borderColor: 'rgba(48, 125, 255, 0.5)',
  },
  scoreRingInner: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  scoreHeroLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  scoreHeroValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primaryDark,
    lineHeight: 32,
  },
  scoreHeroUnit: {
    fontSize: 16,
    fontWeight: '700',
  },
  statsCard: {
    position: 'absolute',
    left: SCREEN_EDGE_PADDING,
    right: SCREEN_EDGE_PADDING,
    bottom: 0,
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
    borderWidth: 1,
    borderColor: colors.primaryLight3,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statCell: {
    width: '50%',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.gray500,
    marginLeft: 16,
  },
  breakdownSection: {
    paddingTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.gray900,
    marginBottom: 14,
  },
  questionCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.primaryLight3,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.primaryLight4,
  },
  questionStatusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
  },
  statusDotCorrect: { backgroundColor: colors.emerald500 },
  statusDotWrong: { backgroundColor: colors.red500 },
  questionHeaderMain: { flex: 1, minWidth: 0 },
  questionMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  questionIndex: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  difficultyPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.primaryLight3,
    borderWidth: 1,
    borderColor: colors.primaryLight2,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
    textTransform: 'capitalize',
  },
  questionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray800,
    lineHeight: 20,
  },
  questionResultIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultIconCorrect: { backgroundColor: 'rgba(16, 185, 129, 0.12)' },
  resultIconWrong: { backgroundColor: 'rgba(239, 68, 68, 0.1)' },
  optionsBlock: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.gray50,
    borderWidth: 1,
    borderColor: colors.gray100,
  },
  optionRowCorrect: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  optionRowWrong: {
    backgroundColor: 'rgba(239, 68, 68, 0.06)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  optionBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionBadgeDefault: { backgroundColor: colors.primaryLight3 },
  optionBadgeCorrect: { backgroundColor: colors.emerald500 },
  optionBadgeWrong: { backgroundColor: colors.red500 },
  optionBadgeText: { fontSize: 11, fontWeight: '700' },
  optionBadgeTextOnColor: { color: colors.white },
  optionBadgeTextMuted: { color: colors.primaryDark },
  optionText: { flex: 1, fontSize: 13, lineHeight: 18 },
  optionTextDefault: { color: colors.gray700 },
  optionTextCorrect: { color: colors.emerald600, fontWeight: '600' },
  optionTextWrong: { color: colors.red500, fontWeight: '600' },
  optionTagCorrect: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.emerald600,
    textTransform: 'uppercase',
  },
  optionTagWrong: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.red500,
    textTransform: 'uppercase',
  },
  analyticsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.primaryLight4,
    borderTopWidth: 1,
    borderTopColor: colors.primaryLight3,
  },
  analyticsLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  analyticsStats: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  analyticsStat: { fontSize: 12 },
  analyticsMuted: { fontSize: 10, color: colors.gray500 },
  analyticsCorrect: { fontWeight: '700', color: colors.emerald500 },
  analyticsWrong: { fontWeight: '700', color: colors.red500 },
  analyticsDot: { color: colors.gray200 },
  analyticsEmpty: { fontSize: 10, color: colors.gray400 },
  footerBtn: { marginTop: 8, marginBottom: 0 },
  errorWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  errorIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray700,
    textAlign: 'center',
    marginBottom: 12,
  },
  errorLink: { fontSize: 14, fontWeight: '600', color: colors.primary },
});
