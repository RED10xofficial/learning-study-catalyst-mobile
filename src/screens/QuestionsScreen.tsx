import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  CheckCircle,
  GraduationCap,
  Maximize2,
  XCircle,
} from 'lucide-react-native';
import { FullscreenZoomImage } from '@/components/FullscreenZoomImage';
import { QuestionAudioPlayer } from '@/components/QuestionAudioPlayer';
import { QuestionDescription } from '@/components/QuestionDescription';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { apiFetch, getImageSrc } from '@/lib/api';
import { examHref } from '@/lib/routes';
import { colors, spacing } from '@/constants/theme';

const DEFAULT_EXAM_QUESTION_COUNT = 10;

function formatExamDifficulty(d: PendingExam['difficulty']) {
  if (d === 'easy') return 'Easy';
  if (d === 'medium') return 'Medium';
  return 'Hard';
}

function timerAllocationLabel(mins: number | null | undefined) {
  if (!mins || mins <= 0) return null;
  if (mins < 60) return mins === 1 ? '1 minute allowed' : `${mins} minutes allowed`;
  const hours = Math.floor(mins / 60);
  const remainder = mins % 60;
  if (remainder === 0) return hours === 1 ? '1 hour allowed' : `${hours} hours allowed`;
  return `${hours}h ${remainder}m allowed`;
}

type Question = {
  id: string;
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correctAnswer: string | null;
  description: string | null;
  imageUrl: string | null;
  audioUrl: string | null;
  sequenceOrder: number;
};

type PendingExam = {
  id: string;
  unitId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: string;
  totalQuestions: number;
  maxTimeMinutes: number | null;
  expiresAt: string | null;
};

const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const;

function InstructionItem({ title, body }: { title: string; body: string }) {
  return (
    <View style={instructionStyles.item}>
      <Text style={instructionStyles.title}>{title}</Text>
      <Text style={instructionStyles.body}>{body}</Text>
    </View>
  );
}

const instructionStyles = StyleSheet.create({
  item: { marginBottom: 14 },
  title: { fontSize: 13, fontWeight: '700', color: colors.gray800, marginBottom: 4 },
  body: { fontSize: 13, lineHeight: 20, color: colors.gray600 },
});

export function QuestionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { unitId, unitName: unitNameParam, unitImage: unitImageParam } =
    useLocalSearchParams<{ unitId: string; unitName?: string; unitImage?: string }>();

  const unitName = unitNameParam ?? 'Unit';
  const unitImage = unitImageParam || null;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answeredIds, setAnsweredIds] = useState<Set<string>>(new Set());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewMode, setReviewMode] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answerResult, setAnswerResult] = useState<'correct' | 'wrong' | null>(null);
  const [completing, setCompleting] = useState(false);
  const [showExamModal, setShowExamModal] = useState(false);
  const [showExamInstructions, setShowExamInstructions] = useState(false);
  const [pendingExam, setPendingExam] = useState<PendingExam | null>(null);
  const [examDifficulty, setExamDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [examQuestionCount, setExamQuestionCount] = useState(DEFAULT_EXAM_QUESTION_COUNT);
  const [maxQuestionCount, setMaxQuestionCount] = useState(0);
  const [examOptionsLoading, setExamOptionsLoading] = useState(false);
  const [examCreating, setExamCreating] = useState(false);
  const [examStarting, setExamStarting] = useState(false);
  const [examError, setExamError] = useState('');
  const [showFullscreenImage, setShowFullscreenImage] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [qRes, pRes] = await Promise.all([
        apiFetch<{ questions: Question[] }>(`/units/${unitId}/questions`),
        apiFetch<{ progress: { answeredCount: number } }>(`/progress/unit/${unitId}`),
      ]);
      if (qRes.status !== 'success' || !qRes.data?.questions) {
        setError(qRes.message || 'Failed to load questions');
        return;
      }
      const qs = [...qRes.data.questions].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
      setQuestions(qs);

      const ids = new Set<string>();
      for (const q of qs) {
        if (q.correctAnswer != null) ids.add(q.id);
      }
      if (ids.size === 0) {
        const answeredCount = pRes.data?.progress?.answeredCount ?? 0;
        for (let i = 0; i < Math.min(answeredCount, qs.length); i++) {
          ids.add(qs[i]!.id);
        }
      }
      setAnsweredIds(ids);

      const answeredCount = pRes.data?.progress?.answeredCount ?? 0;
      const firstUnanswered = qs.findIndex((q) => !ids.has(q.id));
      setCurrentIdx(
        firstUnanswered >= 0
          ? firstUnanswered
          : Math.min(Math.max(answeredCount, 0), qs.length - 1),
      );
    } catch {
      setError('Failed to load questions');
    } finally {
      setLoading(false);
    }
  }, [unitId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    setSelectedOption(null);
    setAnswerResult(null);
    setShowFullscreenImage(false);
  }, [currentIdx]);

  const currentQuestion = questions[currentIdx] ?? null;
  const allComplete =
    questions.length > 0 && answeredIds.size === questions.length;
  const isLastQuestion = currentIdx === questions.length - 1;

  const options = useMemo(() => {
    if (!currentQuestion) return [];
    return [
      { key: 'A' as const, text: currentQuestion.option1 },
      { key: 'B' as const, text: currentQuestion.option2 },
      { key: 'C' as const, text: currentQuestion.option3 },
      { key: 'D' as const, text: currentQuestion.option4 },
    ].filter((o) => o.text?.trim());
  }, [currentQuestion]);

  const correctAnswerKey = useMemo(() => {
    const q = currentQuestion;
    if (!q?.correctAnswer) return null;
    if (q.option1 === q.correctAnswer) return 'A';
    if (q.option2 === q.correctAnswer) return 'B';
    if (q.option3 === q.correctAnswer) return 'C';
    if (q.option4 === q.correctAnswer) return 'D';
    return null;
  }, [currentQuestion]);

  const imageSrc = getImageSrc(currentQuestion?.imageUrl ?? unitImage);
  const audioSrc = getImageSrc(currentQuestion?.audioUrl ?? null);

  const isCurrentAnswered = currentQuestion
    ? answeredIds.has(currentQuestion.id)
    : false;

  async function handleComplete(andNext: boolean) {
    const q = currentQuestion;
    if (!q || isCurrentAnswered || completing || !selectedOption) return;

    setCompleting(true);
    setAnswerResult(null);
    try {
      const res = await apiFetch<{ correct: boolean }>('/progress', {
        method: 'POST',
        body: { questionId: q.id, answer: selectedOption },
      });

      if (res.status === 'success' && res.data?.correct === true) {
        setAnswerResult('correct');
        setAnsweredIds((prev) => new Set(prev).add(q.id));
        if (andNext && !isLastQuestion) {
          setCurrentIdx((i) => i + 1);
        }
      } else {
        setAnswerResult('wrong');
      }
    } catch {
      setAnswerResult('wrong');
    } finally {
      setCompleting(false);
    }
  }

  function goNext() {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    }
  }

  function goPrev() {
    if (currentIdx > 0) setCurrentIdx((i) => i - 1);
  }

  function selectOption(key: string) {
    if (isCurrentAnswered || completing) return;
    setSelectedOption(key);
    if (answerResult === 'wrong') setAnswerResult(null);
  }

  function optionStyles(key: string) {
    const selected = selectedOption === key;
    const isCorrect = correctAnswerKey === key;
    if (isCurrentAnswered && isCorrect) {
      return { border: styles.optionCorrect, badge: styles.badgeCorrect };
    }
    if (answerResult === 'correct' && selected) {
      return { border: styles.optionCorrect, badge: styles.badgeCorrect };
    }
    if (answerResult === 'wrong' && selected) {
      return { border: styles.optionWrong, badge: styles.badgeWrong };
    }
    if (selected) {
      return { border: styles.optionSelected, badge: styles.badgeSelected };
    }
    return { border: styles.optionDefault, badge: styles.badgeDefault };
  }

  const loadExamCreationOptions = useCallback(async () => {
    if (!unitId) return;
    setExamOptionsLoading(true);
    try {
      const params = new URLSearchParams({
        unitId,
        difficulty: examDifficulty,
      });
      const res = await apiFetch<{
        options: { maxQuestionCount: number };
      }>(`/exams/creation-options?${params.toString()}`);
      if (res.status === 'success' && res.data?.options) {
        const max = res.data.options.maxQuestionCount;
        setMaxQuestionCount(max);
        setExamQuestionCount(
          max < 1 ? 1 : Math.min(DEFAULT_EXAM_QUESTION_COUNT, max),
        );
        return;
      }
      setMaxQuestionCount(0);
      setExamError(res.message || 'Failed to load exam options');
    } catch {
      setMaxQuestionCount(0);
      setExamError('Failed to load exam options');
    } finally {
      setExamOptionsLoading(false);
    }
  }, [unitId, examDifficulty]);

  useEffect(() => {
    if (!showExamModal) return;
    void loadExamCreationOptions();
  }, [showExamModal, loadExamCreationOptions]);

  function openExamModal() {
    setExamError('');
    setExamDifficulty('medium');
    setExamQuestionCount(DEFAULT_EXAM_QUESTION_COUNT);
    setShowExamModal(true);
  }

  async function createExam() {
    if (maxQuestionCount < 1) {
      setExamError('No questions available for this difficulty');
      return;
    }
    const count = Math.min(Math.max(1, examQuestionCount), maxQuestionCount);
    setExamCreating(true);
    setExamError('');
    try {
      const res = await apiFetch<{ exam: PendingExam }>('/exams', {
        method: 'POST',
        body: { unitId, difficulty: examDifficulty, questionCount: count },
      });
      if (res.status === 'success' && res.data?.exam) {
        setShowExamModal(false);
        setPendingExam(res.data.exam);
        setShowExamInstructions(true);
        return;
      }
      if (res.code === 409) {
        const listRes = await apiFetch<{ exams: { id: string; unitId: string; status: string }[] }>(
          '/exams',
        );
        const existing = listRes.data?.exams?.find(
          (e) => e.unitId === unitId && e.status === 'active',
        );
        if (existing) {
          await openExistingExam(existing.id);
          return;
        }
      }
      setExamError(res.message || 'Failed to create exam');
    } catch {
      setExamError('Something went wrong');
    } finally {
      setExamCreating(false);
    }
  }

  async function openExistingExam(examId: string) {
    const res = await apiFetch<{ exam: PendingExam }>(`/exams/${examId}`);
    if (res.status === 'success' && res.data?.exam) {
      setShowExamModal(false);
      if (res.data.exam.expiresAt) {
        router.push(examHref(examId));
      } else {
        setPendingExam(res.data.exam);
        setShowExamInstructions(true);
      }
    }
  }

  async function startExamAndGo() {
    if (!pendingExam) return;
    setExamStarting(true);
    try {
      const res = await apiFetch<{ exam: PendingExam }>(
        `/exams/${pendingExam.id}/start`,
        { method: 'POST' },
      );
      if (res.status === 'success') {
        setShowExamInstructions(false);
        router.push(examHref(pendingExam.id));
      }
    } finally {
      setExamStarting(false);
    }
  }

  if (loading) return <LoadingSpinner full />;
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <PrimaryButton title="Try again" onPress={loadData} fullWidth />
      </View>
    );
  }

  if (!questions.length) {
    return (
      <View style={styles.center}>
        <Text>No questions available.</Text>
        <PrimaryButton title="Back" onPress={() => router.back()} fullWidth />
      </View>
    );
  }

  if (allComplete && !reviewMode) {
    return (
      <View style={styles.center}>
        <View style={styles.completeCard}>
          <CheckCircle size={48} color={colors.emerald500} />
          <Text style={styles.completeTitle}>Unit Complete!</Text>
          <Text style={styles.completeSub}>
            You've answered all {questions.length} questions in {unitName}.
          </Text>
          <View style={styles.completeActions}>
            <PrimaryButton
              title="Review Questions"
              variant="outline"
              fullWidth
              onPress={() => {
                setReviewMode(true);
                setCurrentIdx(0);
              }}
            />
            <PrimaryButton title="Attend Exam" fullWidth onPress={openExamModal} />
          </View>
        </View>
        {renderExamModals()}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* <Pressable onPress={() => router.back()} style={styles.back}>
          <ArrowLeft size={16} color={colors.gray500} />
          <Text style={styles.backText}>Back to Units</Text>
        </Pressable> */}

        <View style={styles.topRow}>
          <Text style={styles.unitLabel} numberOfLines={1}>
            {unitName}
          </Text>
          {allComplete ? (
            <Pressable onPress={openExamModal} style={styles.examChip}>
              <GraduationCap size={14} color="#fff" />
              <Text style={styles.examChipText}>Exam</Text>
            </Pressable>
          ) : null}
        </View>


        {currentQuestion ? (
          <>
            <View style={styles.card}>
              <Text style={styles.cardEyebrow}>Question {currentIdx + 1} of {questions.length}</Text>
              <Text style={styles.qText}>{currentQuestion.question}</Text>

              <View style={styles.optionsGrid}>
                {options.map((opt) => {
                  const { border, badge } = optionStyles(opt.key);
                  const showCorrectBadge =
                    isCurrentAnswered && correctAnswerKey === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      disabled={isCurrentAnswered || completing}
                      onPress={() => selectOption(opt.key)}
                      style={[styles.option, border]}
                    >
                      <View style={[styles.optionBadge, badge]}>
                        <Text
                          style={[
                            styles.optionBadgeText,
                            (selectedOption === opt.key ||
                              (isCurrentAnswered && correctAnswerKey === opt.key) ||
                              (answerResult === 'correct' && selectedOption === opt.key) ||
                              (answerResult === 'wrong' && selectedOption === opt.key)) &&
                              styles.optionBadgeTextOn,
                          ]}
                        >
                          {opt.key}
                        </Text>
                      </View>
                      <View style={styles.optionBody}>
                        <Text style={styles.optionText}>{opt.text}</Text>
                        {showCorrectBadge ? (
                          <View style={styles.correctTag}>
                            <CheckCircle size={12} color={colors.emerald600} />
                            <Text style={styles.correctTagText}>Correct</Text>
                          </View>
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              {answerResult === 'wrong' ? (
                <View style={styles.wrongBanner}>
                  <XCircle size={18} color={colors.red500} />
                  <Text style={styles.wrongBannerText}>
                    Incorrect answer. Please select another option and try again.
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardEyebrowMuted}>Context & Explanation</Text>


              {imageSrc ? (
                <View style={styles.imageWrap}>
                  <Image
                    source={{ uri: imageSrc }}
                    style={styles.qImage}
                    resizeMode="contain"
                  />
                  {/* <View style={styles.imageGradient} pointerEvents="none" /> */}
                  <Pressable
                    accessibilityLabel="View image fullscreen"
                    onPress={() => setShowFullscreenImage(true)}
                    style={styles.fullscreenBtn}
                  >
                    <Maximize2 size={16} color="#fff" strokeWidth={2} />
                  </Pressable>
                  {/* <Text style={styles.imageCaption} numberOfLines={1}>
                    {unitName}
                  </Text> */}
                </View>
              ) : (
                <Text style={styles.noMedia}>No image available</Text>
              )}

              <View style={styles.audioSection}>
                <Text style={styles.cardEyebrowMuted}>Audio Reference</Text>
                <QuestionAudioPlayer
                  src={audioSrc}
                  questionIndex={currentIdx}
                />
              </View>
              <View style={styles.mediaDivider} />

              <QuestionDescription html={currentQuestion.description} />


            </View>
          </>
        ) : null}
      </ScrollView>

      <SafeAreaView style={styles.footerBar} edges={['bottom']}>
        <View style={styles.footer}>
          <View style={styles.footerProgress}>
            <Text style={styles.progressCount}>
              <Text style={styles.progressBold}>{answeredIds.size}</Text>
              <Text style={styles.progressMuted}> / {questions.length}</Text>
            </Text>
            <Text style={styles.progressLabel}> completed</Text>
          </View>

          <View style={styles.footerActions}>
            {currentIdx > 0 ? (
              <PrimaryButton
                title="Prev"
                variant="outline"
                onPress={goPrev}
                style={styles.footerBtnSide}
              />
            ) : null}

            {reviewMode || allComplete ? (
              <>
                {currentIdx < questions.length - 1 ? (
                  <PrimaryButton
                    title="Next"
                    onPress={goNext}
                    fullWidth
                    style={styles.footerBtnMain}
                  />
                ) : (
                  <PrimaryButton
                    title="Done"
                    onPress={() => setReviewMode(false)}
                    fullWidth
                    style={styles.footerBtnMain}
                  />
                )}
              </>
            ) : (
              <>
                {isCurrentAnswered ? (
                  <View style={styles.completedPill}>
                    <CheckCircle size={14} color={colors.emerald600} />
                    <Text style={styles.completedPillText}>Completed</Text>
                  </View>
                ) : null}

                {!(isLastQuestion && isCurrentAnswered) ? (
                  <PrimaryButton
                    title={
                      isCurrentAnswered
                        ? 'Next'
                        : completing
                          ? 'Checking…'
                          : isLastQuestion
                            ? 'Complete Unit'
                            : 'Complete & Next'
                    }
                    disabled={!isCurrentAnswered && !selectedOption}
                    loading={completing && !isCurrentAnswered}
                    onPress={() => {
                      if (isCurrentAnswered) {
                        goNext();
                        return;
                      }
                      handleComplete(!isLastQuestion);
                    }}
                    fullWidth
                    style={styles.footerBtnMain}
                  />
                ) : null}
              </>
            )}
          </View>
        </View>
      </SafeAreaView>

      <FullscreenZoomImage
        visible={showFullscreenImage && !!imageSrc}
        uri={imageSrc ?? ''}
        onClose={() => setShowFullscreenImage(false)}
        topInset={insets.top}
        bottomInset={insets.bottom}
        imageLabel={`Question ${currentIdx + 1} image`}
      />

      {renderExamModals()}
    </View>
  );

  function renderExamModals() {
    return (
      <>
        <Modal visible={showExamModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalSheet}>
              <Text style={styles.modalTitle}>Start Exam</Text>
              <Text style={styles.modalLabel}>Difficulty</Text>
              <View style={styles.diffRow}>
                {(['easy', 'medium', 'hard'] as const).map((d) => (
                  <Pressable
                    key={d}
                    onPress={() => setExamDifficulty(d)}
                    style={[styles.diffChip, examDifficulty === d && styles.diffChipOn]}
                  >
                    <Text style={styles.diffChipText}>{d}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.modalLabel}>Number of questions</Text>
              {examOptionsLoading ? (
                <Text style={styles.modalHint}>Loading options…</Text>
              ) : maxQuestionCount > 0 ? (
                <>
                  <View style={styles.countRow}>
                    <Pressable
                      onPress={() => setExamQuestionCount((n) => Math.max(1, n - 1))}
                      disabled={examQuestionCount <= 1}
                      style={[styles.countBtn, examQuestionCount <= 1 && styles.countBtnDisabled]}
                    >
                      <Text style={styles.countBtnText}>−</Text>
                    </Pressable>
                    <Text style={styles.countValue}>{examQuestionCount}</Text>
                    <Pressable
                      onPress={() =>
                        setExamQuestionCount((n) => Math.min(maxQuestionCount, n + 1))
                      }
                      disabled={examQuestionCount >= maxQuestionCount}
                      style={[
                        styles.countBtn,
                        examQuestionCount >= maxQuestionCount && styles.countBtnDisabled,
                      ]}
                    >
                      <Text style={styles.countBtnText}>+</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.modalHint}>
                    Up to {maxQuestionCount} question{maxQuestionCount === 1 ? '' : 's'} available
                  </Text>
                </>
              ) : (
                <Text style={styles.modalWarning}>No unused questions for this difficulty.</Text>
              )}
              {examError ? <Text style={styles.error}>{examError}</Text> : null}
              <PrimaryButton
                title="Create exam"
                loading={examCreating}
                disabled={examOptionsLoading || maxQuestionCount < 1}
                onPress={createExam}
                fullWidth
              />
              <PrimaryButton title="Cancel" variant="outline" onPress={() => setShowExamModal(false)} fullWidth />
            </View>
          </View>
        </Modal>

        <Modal visible={showExamInstructions} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalSheet, styles.instructionsSheet]}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.instructionsEyebrow}>Practice exam</Text>
                <Text style={styles.modalTitle}>Before you begin</Text>
                {pendingExam ? (
                  <Text style={styles.modalSub}>
                    {formatExamDifficulty(pendingExam.difficulty)} · {pendingExam.totalQuestions}{' '}
                    questions
                    {timerAllocationLabel(pendingExam.maxTimeMinutes)
                      ? ` · ${timerAllocationLabel(pendingExam.maxTimeMinutes)}`
                      : ''}
                  </Text>
                ) : null}

                <View style={styles.instructionList}>
                  <InstructionItem
                    title="Timer"
                    body='The countdown starts when you tap "Start Exam". When time is up, submit to finish your attempt.'
                  />
                  <InstructionItem
                    title="Confirm your answers"
                    body='Select an answer, then use "Confirm & Next" or "Review Later & Next".'
                  />
                  <InstructionItem
                    title="Navigate freely"
                    body='"Previous" and "Next" move between questions without saving your selection.'
                  />
                  <InstructionItem
                    title="Unanswered questions"
                    body="You may leave questions unanswered — they are submitted as blank."
                  />
                  <InstructionItem
                    title="Question palette"
                    body="Use the Questions button to jump to any question (green = answered, yellow = review, gray = unanswered)."
                  />
                </View>
              </ScrollView>

              <PrimaryButton title="Start Exam" loading={examStarting} onPress={startExamAndGo} fullWidth />
              <PrimaryButton
                title="Cancel"
                variant="outline"
                onPress={() => setShowExamInstructions(false)}
                fullWidth
                style={styles.modalCancel}
              />
            </View>
          </View>
        </Modal>
      </>
    );
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1, backgroundColor: colors.white },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    backgroundColor: colors.white,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: colors.background,
  },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  backText: { fontSize: 14, fontWeight: '600', color: colors.gray500 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  unitLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray400,
  },
  examChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  examChipText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  qCount: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.gray400,
  },
  completedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  completedDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.emerald500,
  },
  completedText: { fontSize: 10, fontWeight: '600', color: colors.emerald500 },
  card: {
    backgroundColor: colors.white,
    borderRadius: spacing.cardRadius,
    borderWidth: 1,
    borderColor: colors.gray100,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardEyebrow: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 10,
  },
  cardEyebrowMuted: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.gray400,
    marginBottom: 10,
  },
  qText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray900,
    lineHeight: 24,
    marginBottom: 16,
  },
  optionsGrid: { gap: 10 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: colors.white,
  },
  optionDefault: { borderColor: colors.gray100 },
  optionSelected: { borderColor: colors.primary, backgroundColor: 'rgba(48,125,255,0.06)' },
  optionCorrect: { borderColor: colors.emerald500, backgroundColor: 'rgba(16,185,129,0.08)' },
  optionWrong: { borderColor: colors.red500, backgroundColor: 'rgba(239,68,68,0.06)' },
  optionBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDefault: { backgroundColor: colors.gray100 },
  badgeSelected: { backgroundColor: colors.primary },
  badgeCorrect: { backgroundColor: colors.emerald500 },
  badgeWrong: { backgroundColor: colors.red500 },
  optionBadgeText: { fontSize: 12, fontWeight: '700', color: colors.gray500 },
  optionBadgeTextOn: { color: '#fff' },
  optionBody: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  optionText: { flex: 1, fontSize: 14, color: colors.gray800, lineHeight: 20 },
  correctTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  correctTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.emerald600,
    textTransform: 'uppercase',
  },
  wrongBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(239,68,68,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
  },
  wrongBannerText: { flex: 1, fontSize: 13, fontWeight: '500', color: colors.red500 },
  mediaDivider: {
    marginTop:14,
    height: 1,
    backgroundColor: colors.gray100,
    marginVertical: 16,
  },
  imageWrap: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.white,
    minHeight: 160,
    maxHeight: 280,
  },
  qImage: { width: '100%', height: 240 },
  imageGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 56,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  fullscreenBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageCaption: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 10,
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.85)',
  },
  noMedia: { fontSize: 12, color: colors.gray400, fontStyle: 'italic', marginBottom: 8 },
  audioSection: { marginTop: 24 },
  footerBar: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray100,
  },
  footer: {
    paddingTop: 10,
    paddingHorizontal: 16,
    gap: 8,
  },
  footerProgress: { flexDirection: 'row', alignItems: 'baseline' },
  progressCount: { fontSize: 14 },
  progressBold: { fontWeight: '800', color: colors.gray900 },
  progressMuted: { color: colors.gray400, fontWeight: '500' },
  progressLabel: { fontSize: 11, color: colors.gray400 },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  footerBtnSide: { minWidth: 88 },
  footerBtnMain: { flex: 1, minWidth: 140 },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(16,185,129,0.1)',
  },
  completedPillText: { fontSize: 12, fontWeight: '600', color: colors.emerald600 },
  completeCard: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    gap: 12,
  },
  completeActions: {
    width: '100%',
    gap: 12,
    marginTop: 8,
  },
  completeTitle: { fontSize: 22, fontWeight: '700', color: colors.gray900 },
  completeSub: { fontSize: 14, color: colors.gray500, textAlign: 'center' },
  error: { color: colors.red500, fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    gap: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.gray900 },
  modalLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.gray400,
    marginTop: 8,
    marginBottom: 8,
  },
  modalHint: { fontSize: 12, color: colors.gray500, marginBottom: 8 },
  modalWarning: { fontSize: 12, color: '#D97706', marginBottom: 8 },
  modalSub: { fontSize: 14, color: colors.gray500, marginBottom: 12, lineHeight: 20 },
  modalCancel: { marginTop: 4 },
  instructionsSheet: { maxHeight: '88%' },
  instructionsEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  instructionList: { marginBottom: 12 },
  diffRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 4,
  },
  countBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray200,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  countBtnDisabled: { opacity: 0.4 },
  countBtnText: { fontSize: 20, fontWeight: '700', color: colors.gray700 },
  countValue: { fontSize: 20, fontWeight: '800', color: colors.gray900, minWidth: 32, textAlign: 'center' },
  diffChip: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray200,
    alignItems: 'center',
  },
  diffChipOn: { borderColor: colors.primary, backgroundColor: 'rgba(48,125,255,0.1)' },
  diffChipText: { fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
});
