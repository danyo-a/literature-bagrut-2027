import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  Loader2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { loadExamDrafts, saveExamDrafts } from '../data/pastExams';
import { evaluateExamAnswer } from '../utils/examFeedback';
import { FeedbackCard, FocusAlignmentBadge } from './RealExamQuestionsSection';
import type { ExamAnswerFeedback, PastExamPaper, PastExamQuestion, SavedExamDraft } from '../types/pastExams';

interface ExamSolverViewProps {
  exam: PastExamPaper;
  onBack: () => void;
  onOpenPdf: (exam: PastExamPaper, tab?: 'exam' | 'solution') => void;
}

type SolverStage = 'setup' | 'solving' | 'summary';

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ExamSolverView({ exam, onBack, onOpenPdf }: ExamSolverViewProps) {
  const existingDraft = useMemo(() => loadExamDrafts()[exam.id], [exam.id]);

  const [stage, setStage] = useState<SolverStage>(() =>
    existingDraft?.completed
      ? 'summary'
      : existingDraft?.selectedQuestionIds?.length
        ? 'solving'
        : 'setup'
  );

  // Selected sections obeying exam rules (mandatory always included)
  const [selectedSectionIds, setSelectedSectionIds] = useState<string[]>(() => {
    if (existingDraft?.selectedSectionIds?.length) return existingDraft.selectedSectionIds;
    const mandatory = exam.sections.filter((s) => s.mandatory).map((s) => s.id);
    if (exam.examCode === '8282') {
      const firstOptional = exam.sections.find((s) => !s.mandatory);
      return firstOptional ? [...mandatory, firstOptional.id] : mandatory;
    }
    return exam.sections.slice(0, exam.requiredSectionsCount).map((s) => s.id);
  });

  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>(
    () => existingDraft?.selectedQuestionIds || []
  );
  const [answers, setAnswers] = useState<Record<string, string>>(
    () => existingDraft?.answers || {}
  );
  const [feedbackMap, setFeedbackMap] = useState<Record<string, ExamAnswerFeedback>>(
    () => existingDraft?.feedbackByQuestion || {}
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [onlyMatchFocus, setOnlyMatchFocus] = useState(false);

  // Optional exam countdown timer
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);
  const [submitting, setSubmitting] = useState(false);

  const allQuestionsMap = useMemo(() => {
    const map = new Map<string, PastExamQuestion>();
    for (const sec of exam.sections) {
      for (const q of sec.questions) {
        map.set(q.id, q);
      }
    }
    return map;
  }, [exam]);

  // Persist draft automatically to localStorage
  useEffect(() => {
    const allDrafts = loadExamDrafts();
    const updated: SavedExamDraft = {
      examId: exam.id,
      selectedSectionIds,
      selectedQuestionIds,
      answers,
      updatedAt: new Date().toISOString(),
      completed: stage === 'summary',
      feedbackByQuestion: feedbackMap,
    };
    saveExamDrafts({ ...allDrafts, [exam.id]: updated });
  }, [exam.id, selectedSectionIds, selectedQuestionIds, answers, stage, feedbackMap]);

  // Countdown tick
  useEffect(() => {
    if (!timerEnabled || !timerRunning || stage !== 'solving') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerEnabled, timerRunning, stage]);

  const toggleSection = (secId: string) => {
    const sec = exam.sections.find((s) => s.id === secId);
    if (!sec || sec.mandatory) return;

    setSelectedSectionIds((prev) => {
      if (prev.includes(secId)) {
        return prev.filter((id) => id !== secId);
      }
      // If part of a choiceGroup (e.g. 8282 Drama vs Reading Book), replace other in group
      if (sec.choiceGroup) {
        const sameGroupIds = exam.sections
          .filter((s) => s.choiceGroup === sec.choiceGroup)
          .map((s) => s.id);
        return [...prev.filter((id) => !sameGroupIds.includes(id)), secId];
      }
      // Otherwise respect exam.requiredSectionsCount
      const nonMandatory = prev.filter((id) => {
        const s = exam.sections.find((x) => x.id === id);
        return s && !s.mandatory;
      });
      const mandatoryIds = exam.sections.filter((s) => s.mandatory).map((s) => s.id);
      const maxOptional = Math.max(1, exam.requiredSectionsCount - mandatoryIds.length);
      if (nonMandatory.length >= maxOptional) {
        return [...mandatoryIds, ...nonMandatory.slice(1), secId];
      }
      return [...prev, secId];
    });
  };

  const toggleQuestion = (secId: string, qId: string) => {
    const sec = exam.sections.find((s) => s.id === secId);
    if (!sec) return;
    setSelectedQuestionIds((prev) => {
      if (prev.includes(qId)) return prev.filter((id) => id !== qId);
      const currentInSec = sec.questions.map((q) => q.id).filter((id) => prev.includes(id));
      if (currentInSec.length >= sec.requiredCount) {
        // Swap oldest selection in this section
        const withoutOldest = prev.filter((id) => id !== currentInSec[0]);
        return [...withoutOldest, qId];
      }
      return [...prev, qId];
    });
  };

  // Ordered chosen questions belonging to selected sections
  const chosenQuestions = useMemo(() => {
    const list: PastExamQuestion[] = [];
    for (const sec of exam.sections) {
      if (!selectedSectionIds.includes(sec.id)) continue;
      for (const q of sec.questions) {
        if (selectedQuestionIds.includes(q.id)) {
          list.push(q);
        }
      }
    }
    return list;
  }, [exam, selectedSectionIds, selectedQuestionIds]);

  const startSolving = () => {
    if (chosenQuestions.length === 0) return;
    setActiveIndex(0);
    setStage('solving');
    if (timerEnabled) setTimerRunning(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishExam = async () => {
    setTimerRunning(false);
    setSubmitting(true);
    try {
      const nextFeedback: Record<string, ExamAnswerFeedback> = { ...feedbackMap };
      for (const q of chosenQuestions) {
        const studentAnswer = answers[q.id] || '';
        if (studentAnswer.trim()) {
          nextFeedback[q.id] = await evaluateExamAnswer({
            question: q,
            studentAnswer,
            isOfficialRubric: exam.isOfficialRubric,
            requestModelAnswer: false,
          });
        }
      }
      setFeedbackMap(nextFeedback);
      setStage('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const resetDraft = () => {
    setStage('setup');
    setSelectedQuestionIds([]);
    setAnswers({});
    setFeedbackMap({});
    setSecondsLeft(exam.durationMinutes * 60);
    setTimerRunning(false);
  };

  const totalEstimated = useMemo(() => {
    let score = 0;
    let max = 0;
    for (const q of chosenQuestions) {
      max += q.points;
      const fb = feedbackMap[q.id];
      if (fb) score += fb.estimatedScore;
    }
    return {
      score: Math.round(score * 10) / 10,
      max: Math.round(max * 10) / 10,
    };
  }, [chosenQuestions, feedbackMap]);

  const activeQuestion = chosenQuestions[activeIndex] || allQuestionsMap.get(selectedQuestionIds[0] || '');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-soft-fade">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#5B3FD9] cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>חזרה לבגרויות משנים קודמות</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {exam.pdfUrl && (
            <button
              type="button"
              onClick={() => onOpenPdf(exam, 'exam')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#5B3FD9] text-xs font-semibold text-[#1E1B4B] cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#5B3FD9]" />
              <span>צפייה בשאלון המקורי</span>
            </button>
          )}
          {stage === 'solving' && timerEnabled && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1E1B4B] text-white text-xs font-mono tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span>{formatTimer(secondsLeft)}</span>
              <button
                type="button"
                onClick={() => setTimerRunning((v) => !v)}
                aria-label={timerRunning ? 'השהה שעון' : 'הפעל שעון'}
                className="hover:text-[#FDE68A] cursor-pointer"
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Header */}
      <header className="rounded-3xl bg-white border border-[#E6E0D6] p-6 sm:p-7 space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#5B3FD9]">
          <span className="font-mono px-2 py-0.5 rounded-md bg-[#F2EEFD]">{exam.examCode}</span>
          <span>{exam.season} {exam.yearHebrew} ({exam.yearGregorian})</span>
          <span aria-hidden="true">·</span>
          <span>{exam.durationLabel}</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
          פתרון שאלון מלא: {exam.title}
        </h1>
        <p className="text-sm text-[#475569]">{exam.requiredSectionsRule}</p>
      </header>

      {/* STAGE 1: SETUP (Instructions + Section & Question Selection) */}
      {stage === 'setup' && (
        <div className="space-y-6">
          {/* Original Instructions */}
          <section className="rounded-3xl bg-[#FAF7F2] border border-[#E6E0D6] p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold text-[#1E1B4B]">הוראות הבחינה המקוריות</h2>
            <ul className="space-y-1.5 text-sm text-[#334155] leading-relaxed list-disc list-inside">
              {exam.instructions.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 font-semibold text-[#1E1B4B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={timerEnabled}
                  onChange={(e) => setTimerEnabled(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#5B3FD9]"
                />
                <span>הפעל שעון בחינה ({exam.durationLabel})</span>
              </label>
              <label className="inline-flex items-center gap-2 font-semibold text-[#047857] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyMatchFocus}
                  onChange={(e) => setOnlyMatchFocus(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#047857]"
                />
                <span>הצג רק שאלות המתאימות למיקוד תשפ״ז</span>
              </label>
            </div>
          </section>

          {/* Sections Selection */}
          <section className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#1E1B4B]">
              1. בחירת פרקים בהתאם להוראות השאלון
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {exam.sections.map((sec) => {
                const selected = selectedSectionIds.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    className={`text-right rounded-2xl border p-4 space-y-1.5 transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#F2EEFD] border-[#5B3FD9] text-[#1E1B4B]'
                        : 'bg-white border-[#E6E0D6] text-[#475569] hover:border-[#5B3FD9]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#5B3FD9]">
                        {sec.mandatory ? 'חובה' : sec.choiceGroup ? 'בחירה (1 מתוך 2)' : 'פרק לבחירה'}
                      </span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-[#5B3FD9]" />}
                    </div>
                    <div className="text-sm font-bold">{sec.title}</div>
                    <div className="text-[11px] text-[#64748B]">
                      יש לבחור {sec.requiredCount} שאלות · {Math.round(sec.pointsPerSection * 10) / 10} נק׳
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Questions Selection per chosen section */}
          <section className="space-y-5">
            <h2 className="font-serif text-xl font-bold text-[#1E1B4B]">
              2. בחירת שאלות בכל פרק
            </h2>
            {exam.sections
              .filter((sec) => selectedSectionIds.includes(sec.id))
              .map((sec) => {
                const visibleQs = onlyMatchFocus
                  ? sec.questions.filter((q) => q.focus2027 === 'match')
                  : sec.questions;
                const pickedInSec = sec.questions.filter((q) =>
                  selectedQuestionIds.includes(q.id)
                ).length;

                return (
                  <div
                    key={sec.id}
                    className="rounded-3xl bg-white border border-[#E6E0D6] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFEAE2]">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-[#1E1B4B]">{sec.title}</h3>
                        <p className="text-xs text-[#64748B]">{sec.instructions}</p>
                      </div>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          pickedInSec >= sec.requiredCount
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : 'bg-[#FFFBEB] text-[#B45309]'
                        }`}
                      >
                        נבחרו {pickedInSec} מתוך {sec.requiredCount}
                      </span>
                    </div>

                    {visibleQs.length === 0 ? (
                      <p className="text-xs text-[#64748B] py-3">
                        אין שאלות שמתאימות למיקוד תשפ״ז בפרק זה. בטלו את הסינון למעלה כדי לבחור שאלה.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {visibleQs.map((q) => {
                          const checked = selectedQuestionIds.includes(q.id);
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => toggleQuestion(sec.id, q.id)}
                              className={`w-full text-right rounded-2xl border p-4 transition-all cursor-pointer flex items-start gap-3 ${
                                checked
                                  ? 'bg-[#F2EEFD]/70 border-[#5B3FD9]'
                                  : 'bg-[#FAF7F2] border-[#E6E0D6] hover:border-[#5B3FD9]/40'
                              }`}
                            >
                              <span
                                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                                  checked
                                    ? 'bg-[#5B3FD9] border-[#5B3FD9] text-white'
                                    : 'bg-white border-[#CBD5E1]'
                                }`}
                              >
                                {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                              </span>
                              <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#1E1B4B]">
                                    <span className="font-mono text-[#5B3FD9] ml-1">שאלה {q.number}</span>
                                    · {q.workLabel}
                                  </span>
                                  <FocusAlignmentBadge alignment={q.focus2027} note={q.focusNote} />
                                </div>
                                <p className="text-xs sm:text-sm text-[#475569] line-clamp-2 leading-relaxed">
                                  {q.prompt}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
          </section>

          <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1E1B4B] text-white p-4 shadow-xl">
            <div className="text-xs sm:text-sm">
              נבחרו <strong className="font-mono">{chosenQuestions.length}</strong> שאלות לפתרון
            </div>
            <button
              type="button"
              onClick={startSolving}
              disabled={chosenQuestions.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#1E1B4B] hover:bg-[#F2EEFD] disabled:opacity-50 text-sm font-bold cursor-pointer"
            >
              <span>התחל לפתור את השאלון</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: SOLVING */}
      {stage === 'solving' && activeQuestion && (
        <div className="space-y-5">
          {/* Question Navigation Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-[#E6E0D6] p-3">
            <div className="flex flex-wrap items-center gap-2">
              {chosenQuestions.map((q, idx) => {
                const answered = Boolean(answers[q.id]?.trim());
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      idx === activeIndex
                        ? 'bg-[#5B3FD9] text-white'
                        : answered
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : 'bg-[#FAF7F2] text-[#475569] hover:bg-[#F2EEFD]'
                    }`}
                  >
                    שאלה {q.number} {answered ? '✓' : ''}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStage('setup')}
              className="text-xs font-semibold text-[#5B3FD9] hover:underline cursor-pointer"
            >
              שנה בחירת שאלות
            </button>
          </div>

          {/* Active Question Card */}
          <div className="rounded-3xl bg-white border border-[#E6E0D6] p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFEAE2]">
              <div className="text-xs font-bold text-[#475569]">
                <span className="text-[#5B3FD9] font-mono">שאלה {activeQuestion.number}</span>
                {' · '}
                {activeQuestion.sectionTitle}
                {' · '}
                {activeQuestion.pointsLabel}
              </div>
              <FocusAlignmentBadge alignment={activeQuestion.focus2027} note={activeQuestion.focusNote} />
            </div>

            <div className="space-y-2">
              <div className="text-sm font-bold text-[#5B3FD9]">{activeQuestion.workLabel}</div>
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] p-5 font-serif text-base text-[#1E1B4B] leading-[1.85] whitespace-pre-line">
                {activeQuestion.prompt}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#1E1B4B]">התשובה שלך (שמירה אוטומטית)</span>
                <span className="font-mono text-[#94A3B8]">
                  {answers[activeQuestion.id]?.trim()
                    ? answers[activeQuestion.id].trim().split(/\s+/).length
                    : 0}{' '}
                  מילים
                </span>
              </div>
              <textarea
                rows={10}
                value={answers[activeQuestion.id] || ''}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [activeQuestion.id]: e.target.value }))
                }
                placeholder="התחל לכתוב את תשובתך כאן..."
                className="w-full p-4 rounded-2xl border border-[#E6E0D6] focus:border-[#5B3FD9] focus:outline-none text-base text-[#1E1B4B] leading-[1.8]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E6E0D6] bg-[#FAF7F2] disabled:opacity-40 text-sm font-semibold text-[#1E1B4B] cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>שאלה קודמת</span>
                </button>
                <button
                  type="button"
                  disabled={activeIndex >= chosenQuestions.length - 1}
                  onClick={() =>
                    setActiveIndex((i) => Math.min(chosenQuestions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E6E0D6] bg-[#FAF7F2] disabled:opacity-40 text-sm font-semibold text-[#1E1B4B] cursor-pointer"
                >
                  <span>שאלה הבאה</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={finishExam}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Flag className="w-4 h-4" />}
                <span>{submitting ? 'מפיק משוב...' : 'סיום בחינה וקבלת משוב'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3: SUMMARY & FEEDBACK */}
      {stage === 'summary' && (
        <div className="space-y-6">
          <section className="rounded-3xl bg-gradient-to-l from-[#1E1B4B] to-[#3B2E8F] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs text-[#E2E8F0] font-semibold">
                {exam.isOfficialRubric
                  ? 'סיכום על בסיס המחוון המצורף'
                  : 'סיכום לימודי — ניקוד משוער בלבד (ללא מחוון רשמי)'}
              </div>
              <h2 className="font-serif text-3xl font-bold">סיימת את סימולציית השאלון!</h2>
              <p className="text-sm text-[#CBD5E1]">
                להלן משוב מפורט לכל שאלה שענית עליה, כולל הצעות לשיפור וביסוס בטקסט.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 px-6 py-4 text-center shrink-0">
              <div className="text-xs text-[#E2E8F0]">ניקוד משוער</div>
              <div className="font-mono text-3xl font-bold tabular-nums">
                {totalEstimated.score} / {totalEstimated.max}
              </div>
            </div>
          </section>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setStage('solving')}
              className="px-4 py-2.5 rounded-xl bg-white border border-[#E6E0D6] text-sm font-semibold text-[#1E1B4B] hover:border-[#5B3FD9] cursor-pointer"
            >
              חזרה לעריכת תשובות
            </button>
            <button
              type="button"
              onClick={resetDraft}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] text-sm font-semibold text-[#475569] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>פתרון חדש</span>
            </button>
            {exam.solutionPdfUrl && (
              <button
                type="button"
                onClick={() => onOpenPdf(exam, 'solution')}
                className="px-4 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
              >
                צפה בהצעת הפתרון (יואל גבע)
              </button>
            )}
          </div>

          <div className="space-y-4">
            {chosenQuestions.map((q) => {
              const fb = feedbackMap[q.id];
              const ans = answers[q.id] || '';
              return (
                <div
                  key={q.id}
                  className="rounded-3xl bg-white border border-[#E6E0D6] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFEAE2]">
                    <div className="text-sm font-bold text-[#1E1B4B]">
                      <span className="font-mono text-[#5B3FD9] ml-1.5">שאלה {q.number}</span>
                      {q.workLabel}
                    </div>
                    <FocusAlignmentBadge alignment={q.focus2027} note={q.focusNote} />
                  </div>
                  <p className="text-sm text-[#475569] font-serif whitespace-pre-line">{q.prompt}</p>
                  {ans.trim() ? (
                    <div className="rounded-2xl bg-[#FAF7F2] p-4 text-sm text-[#1E1B4B] whitespace-pre-line leading-relaxed">
                      <strong className="block text-xs text-[#64748B] mb-1">התשובה שלך:</strong>
                      {ans}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-[#FEF2F2] p-4 text-xs text-[#991B1B]">
                      לא נכתבה תשובה לשאלה זו.
                    </div>
                  )}
                  {fb && <FeedbackCard feedback={fb} />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
