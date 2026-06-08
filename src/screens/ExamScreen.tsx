import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutGrid } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { apiFetch } from '@/lib/api';
import { examResultHref } from '@/lib/routes';
import { colors } from '@/constants/theme';

type QuestionStatus = 'unanswered' | 'review' | 'answered';

type ExamQuestion = {
  id: string;
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
};

type Exam = {
  id: string;
  status: string;
  difficulty: string;
  totalQuestions: number;
  expiresAt: string | null;
  maxTimeMinutes: number | null;
};

function answerKeyForQuestion(q: ExamQuestion, answer: string | undefined): string | null {
  if (!answer) return null;
  const upper = answer.toUpperCase();
  if (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D') return upper;
  if (q.option1 === answer) return 'A';
  if (q.option2 === answer) return 'B';
  if (q.option3 === answer) return 'C';
  if (q.option4 === answer) return 'D';
  return null;
}

export function ExamScreen() {
  const { examId } = useLocalSearchParams<{ examId: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [statusMap, setStatusMap] = useState<Record<string, QuestionStatus>>({});
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [remainingSec, setRemainingSec] = useState<number | null>(null);
  const [timeExpired, setTimeExpired] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showQuestionSheet, setShowQuestionSheet] = useState(false);
  const [showTimeUpModal, setShowTimeUpModal] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [eRes, qRes] = await Promise.all([
        apiFetch<{ exam: Exam }>(`/exams/${examId}`),
        apiFetch<{ questions: ExamQuestion[] }>(`/exams/${examId}/questions`),
      ]);
      if (eRes.status !== 'success' || !eRes.data?.exam) {
        setError(eRes.message || 'Failed to load exam');
        return;
      }
      if (eRes.data.exam.status === 'submitted') {
        router.replace(examResultHref(examId!));
        return;
      }
      if (!eRes.data.exam.expiresAt) {
        setError('This exam has not been started yet. Go back and tap Start Exam.');
        return;
      }
      setExam(eRes.data.exam);
      setQuestions(qRes.data?.questions ?? []);
      const end = new Date(eRes.data.exam.expiresAt).getTime();
      const sec = Math.max(0, Math.floor((end - Date.now()) / 1000));
      setRemainingSec(sec);
      setTimeExpired(sec <= 0);
      if (sec <= 0) setShowTimeUpModal(true);
    } catch {
      setError('Failed to load exam');
    } finally {
      setLoading(false);
    }
  }, [examId, router]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (remainingSec === null || remainingSec <= 0) return;
    const t = setInterval(() => {
      setRemainingSec((s) => {
        if (s === null || s <= 1) {
          setTimeExpired(true);
          setShowTimeUpModal(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [remainingSec]);

  const q = questions[currentIdx];
  const isLastQuestion = currentIdx === questions.length - 1;

  const options = useMemo(() => {
    if (!q) return [];
    return [
      { key: 'A' as const, text: q.option1 },
      { key: 'B' as const, text: q.option2 },
      { key: 'C' as const, text: q.option3 },
      { key: 'D' as const, text: q.option4 },
    ].filter((o) => o.text?.trim());
  }, [q]);

  const displayedKey = useMemo(() => {
    if (pendingKey) return pendingKey;
    if (!q) return null;
    return answerKeyForQuestion(q, answersMap[q.id]);
  }, [pendingKey, q, answersMap]);

  const currentStatus = q ? (statusMap[q.id] ?? 'unanswered') : 'unanswered';
  const hasSelection = displayedKey != null;
  const navDisabled = submitting || timeExpired;

  const submitSummary = useMemo(() => {
    let answered = 0;
    let review = 0;
    for (const question of questions) {
      const status = statusMap[question.id] ?? 'unanswered';
      if (status === 'answered') answered += 1;
      else if (status === 'review') review += 1;
    }
    return {
      total: questions.length,
      answered,
      review,
      unanswered: questions.length - answered - review,
    };
  }, [questions, statusMap]);

  const timerLabel = useMemo(() => {
    if (timeExpired) return 'Time up';
    if (remainingSec === null) return null;
    const m = Math.floor(remainingSec / 60);
    const s = remainingSec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }, [remainingSec, timeExpired]);

  useEffect(() => {
    if (!q) {
      setPendingKey(null);
      return;
    }
    setPendingKey(answerKeyForQuestion(q, answersMap[q.id]));
  }, [currentIdx, q?.id]);

  function questionStatus(questionId: string): QuestionStatus {
    return statusMap[questionId] ?? 'unanswered';
  }

  function saveAnswer(questionId: string, answerKey: string, status: QuestionStatus) {
    setAnswersMap((prev) => ({ ...prev, [questionId]: answerKey }));
    setStatusMap((prev) => ({ ...prev, [questionId]: status }));
  }

  function commitAnswer(status: 'review' | 'answered', advance: boolean) {
    if (!q || !displayedKey || navDisabled) return;
    if (!options.some((o) => o.key === displayedKey)) return;
    saveAnswer(q.id, displayedKey, status);
    setPendingKey(displayedKey);
    if (advance && !isLastQuestion) setCurrentIdx((i) => i + 1);
  }

  function commitPendingAnswer() {
    if (!q || !displayedKey) return;
    const existing = questionStatus(q.id);
    saveAnswer(q.id, displayedKey, existing === 'unanswered' ? 'answered' : existing);
  }

  function openSubmitConfirm() {
    commitPendingAnswer();
    setShowSubmitConfirm(true);
  }

  async function confirmSubmitExam() {
    setShowSubmitConfirm(false);
    setShowTimeUpModal(false);
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        answers: questions.map((question) => ({
          questionId: question.id,
          selectedAnswer: answersMap[question.id] ?? null,
        })),
      };
      const res = await apiFetch<{ exam: Exam }>(`/exams/${examId}/submit`, {
        method: 'POST',
        body: payload,
      });
      if (res.status === 'success') {
        router.replace(examResultHref(examId!));
      } else {
        setSubmitError(res.message || 'Submit failed');
      }
    } catch {
      setSubmitError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function tileStyle(idx: number, questionId: string) {
    const status = questionStatus(questionId);
    const isCurrent = idx === currentIdx;
    if (status === 'answered') {
      return [styles.tile, styles.tileAnswered, isCurrent && styles.tileCurrent];
    }
    if (status === 'review') {
      return [styles.tile, styles.tileReview, isCurrent && styles.tileCurrent];
    }
    return [styles.tile, styles.tileUnanswered, isCurrent && styles.tileCurrent];
  }

  if (loading) return <LoadingSpinner full />;
  if (error && !questions.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <PrimaryButton title="Back" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.top}>
          {timerLabel ? (
            <Text style={[styles.timer, timeExpired && styles.timerExpired]}>{timerLabel}</Text>
          ) : null}
          <Text style={styles.meta}>
            Exam · {exam?.difficulty} · {currentIdx + 1}/{questions.length}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <Text style={styles.qIndex}>Question {currentIdx + 1}</Text>
          {currentStatus === 'answered' ? (
            <Text style={styles.statusAnswered}>Answered</Text>
          ) : currentStatus === 'review' ? (
            <Text style={styles.statusReview}>Marked for review</Text>
          ) : null}
        </View>

        {q ? (
          <>
            <Text style={styles.qText}>{q.question}</Text>
            {options.map((opt) => (
              <Pressable
                key={opt.key}
                disabled={navDisabled}
                onPress={() => setPendingKey(opt.key)}
                style={[
                  styles.option,
                  displayedKey === opt.key && styles.optionOn,
                  navDisabled && styles.optionDisabled,
                ]}
              >
                <Text style={styles.optionKey}>{opt.key}</Text>
                <Text style={styles.optionText}>{opt.text}</Text>
              </Pressable>
            ))}
          </>
        ) : null}

        {submitError ? <Text style={styles.error}>{submitError}</Text> : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.navRow}>
          <PrimaryButton
            title="Previous"
            variant="outline"
            disabled={currentIdx === 0 || navDisabled}
            onPress={() => setCurrentIdx((i) => i - 1)}
            style={styles.navBtn}
          />
          <PrimaryButton
            title="Next"
            variant="outline"
            disabled={isLastQuestion || navDisabled}
            onPress={() => setCurrentIdx((i) => i + 1)}
            style={styles.navBtn}
          />
        </View>

        <View style={styles.actionRow}>
          {!isLastQuestion ? (
            <Pressable
              disabled={!hasSelection || navDisabled}
              onPress={() => commitAnswer('review', true)}
              style={[styles.actionBtn, styles.reviewBtn, (!hasSelection || navDisabled) && styles.actionDisabled]}
            >
              <Text style={styles.reviewBtnText}>Review Later & Next</Text>
            </Pressable>
          ) : (
            <Pressable
              disabled={!hasSelection || navDisabled}
              onPress={() => commitAnswer('review', false)}
              style={[styles.actionBtn, styles.reviewBtn, (!hasSelection || navDisabled) && styles.actionDisabled]}
            >
              <Text style={styles.reviewBtnText}>Review Later</Text>
            </Pressable>
          )}

          {!isLastQuestion ? (
            <Pressable
              disabled={!hasSelection || navDisabled}
              onPress={() => commitAnswer('answered', true)}
              style={[styles.actionBtn, styles.confirmBtn, (!hasSelection || navDisabled) && styles.actionDisabled]}
            >
              <Text style={styles.confirmBtnText}>Confirm & Next</Text>
            </Pressable>
          ) : (
            <Pressable
              disabled={!hasSelection || navDisabled}
              onPress={() => commitAnswer('answered', false)}
              style={[styles.actionBtn, styles.confirmBtn, (!hasSelection || navDisabled) && styles.actionDisabled]}
            >
              <Text style={styles.confirmBtnText}>Confirm</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.navRow}>
          <Pressable
            onPress={() => setShowQuestionSheet(true)}
            disabled={submitting}
            style={[styles.paletteBtn, submitting && styles.actionDisabled]}
          >
            <LayoutGrid size={16} color={colors.primary} />
            <Text style={styles.paletteBtnText}>Questions</Text>
          </Pressable>
          <Pressable
            disabled={submitting}
            onPress={openSubmitConfirm}
            style={[styles.actionBtn, styles.submitBtn, submitting && styles.actionDisabled]}
          >
            <Text style={styles.submitBtnText}>{submitting ? 'Submitting…' : 'Submit Exam'}</Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={showSubmitConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Submit exam?</Text>
            <Text style={styles.modalSub}>Review your progress before submitting.</Text>
            <View style={styles.summaryGrid}>
              <SummaryCell label="Total" value={submitSummary.total} />
              <SummaryCell label="Answered" value={submitSummary.answered} color={colors.emerald600} />
              <SummaryCell label="Review" value={submitSummary.review} color="#D97706" />
              <SummaryCell label="Unanswered" value={submitSummary.unanswered} />
            </View>
            <Text style={styles.modalHint}>Unanswered questions will be submitted as blank.</Text>
            <PrimaryButton title="Confirm Submit" loading={submitting} onPress={confirmSubmitExam} fullWidth />
            <PrimaryButton
              title="Cancel"
              variant="outline"
              disabled={submitting}
              onPress={() => setShowSubmitConfirm(false)}
              fullWidth
              style={styles.modalCancel}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showQuestionSheet} transparent animationType="slide">
        <Pressable style={styles.sheetOverlay} onPress={() => setShowQuestionSheet(false)}>
          <Pressable style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Jump to question</Text>
            <View style={styles.legendRow}>
              <LegendDot color={colors.gray200} label="Unanswered" />
              <LegendDot color="#FBBF24" label="Review" />
              <LegendDot color={colors.emerald500} label="Answered" />
            </View>
            <View style={styles.tileGrid}>
              {questions.map((question, idx) => (
                <Pressable
                  key={question.id}
                  disabled={navDisabled}
                  onPress={() => {
                    setCurrentIdx(idx);
                    setShowQuestionSheet(false);
                  }}
                  style={tileStyle(idx, question.id)}
                >
                  <Text
                    style={[
                      styles.tileText,
                      questionStatus(question.id) === 'answered' && styles.tileTextOnDark,
                    ]}
                  >
                    {idx + 1}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={showTimeUpModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Time is up</Text>
            <Text style={styles.modalSub}>
              Your exam time has ended. Submit now to save your answers. Unanswered questions will be
              recorded as blank.
            </Text>
            <PrimaryButton title="Submit Exam" onPress={openSubmitConfirm} fullWidth />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function SummaryCell({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <View style={styles.summaryCell}>
      <Text style={[styles.summaryValue, color ? { color } : null]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16, paddingBottom: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  timer: { fontWeight: '700', color: colors.primary },
  timerExpired: { color: colors.red500 },
  meta: { fontSize: 12, color: colors.gray500, textTransform: 'uppercase' },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  qIndex: { fontSize: 10, fontWeight: '700', color: colors.gray400, textTransform: 'uppercase', letterSpacing: 0.8 },
  statusAnswered: { fontSize: 10, fontWeight: '700', color: colors.emerald500 },
  statusReview: { fontSize: 10, fontWeight: '700', color: '#D97706' },
  qText: { fontSize: 16, fontWeight: '600', marginBottom: 16, lineHeight: 24 },
  option: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
    marginBottom: 8,
  },
  optionOn: { borderColor: colors.primary, backgroundColor: 'rgba(48,125,255,0.08)' },
  optionDisabled: { opacity: 0.6 },
  optionKey: { fontWeight: '700', color: colors.primary },
  optionText: { flex: 1, fontSize: 14 },
  footer: {
    gap: 8,
    padding: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray100,
  },
  navRow: { flexDirection: 'row', gap: 8 },
  navBtn: { flex: 1 },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: {
    flex: 1,
    minWidth: '46%',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionDisabled: { opacity: 0.5 },
  reviewBtn: { borderWidth: 1, borderColor: '#FCD34D', backgroundColor: '#FFFBEB' },
  reviewBtnText: { fontSize: 12, fontWeight: '700', color: '#B45309', textAlign: 'center' },
  confirmBtn: { backgroundColor: colors.primary },
  confirmBtnText: { fontSize: 12, fontWeight: '700', color: colors.white, textAlign: 'center' },
  submitBtn: { flex: 1, backgroundColor: colors.emerald500 },
  submitBtnText: { fontSize: 13, fontWeight: '700', color: colors.white },
  paletteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primaryLight2,
    backgroundColor: colors.primaryLight4,
    paddingVertical: 12,
  },
  paletteBtnText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  error: { color: colors.red500, marginTop: 8 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,
    gap: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.gray900 },
  modalSub: { fontSize: 14, color: colors.gray500, lineHeight: 20 },
  modalHint: { fontSize: 12, color: colors.gray400 },
  modalCancel: { marginTop: 4 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 8 },
  summaryCell: {
    width: '47%',
    backgroundColor: colors.gray50,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  summaryValue: { fontSize: 22, fontWeight: '800', color: colors.gray900 },
  summaryLabel: { fontSize: 11, color: colors.gray500, marginTop: 2 },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    maxHeight: '70%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.gray200,
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 14, fontWeight: '700', color: colors.gray900, marginBottom: 10 },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 12, height: 12, borderRadius: 4 },
  legendText: { fontSize: 10, color: colors.gray500 },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 8 },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileCurrent: { borderWidth: 2, borderColor: colors.primary },
  tileUnanswered: { backgroundColor: colors.gray200 },
  tileReview: { backgroundColor: '#FBBF24' },
  tileAnswered: { backgroundColor: colors.emerald500 },
  tileText: { fontSize: 12, fontWeight: '800', color: colors.gray800 },
  tileTextOnDark: { color: colors.white },
});
