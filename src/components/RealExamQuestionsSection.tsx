import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Eye,
  FileText,
  HelpCircle,
  Lightbulb,
  Loader2,
  MessageSquareText,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { loadSingleAnswers, saveSingleAnswers } from '../data/pastExams';
import { evaluateExamAnswer } from '../utils/examFeedback';
import type {
  ExamAnswerFeedback,
  FocusAlignment,
  PastExamPaper,
  PastExamQuestion,
} from '../types/pastExams';

export function FocusAlignmentBadge({
  alignment,
  note,
}: {
  alignment: FocusAlignment;
  note?: string;
}) {
  const styles: Record<FocusAlignment, { bg: string; text: string; label: string; icon: typeof CheckCircle2 }> = {
    match: {
      bg: 'bg-[#ECFDF5] border-[#A7F3D0]',
      text: 'text-[#047857]',
      label: 'מתאים למיקוד',
      icon: CheckCircle2,
    },
    out: {
      bg: 'bg-[#FEF2F2] border-[#FECACA]',
      text: 'text-[#B91C1C]',
      label: 'מחוץ למיקוד',
      icon: XCircle,
    },
    unclear: {
      bg: 'bg-[#FFFBEB] border-[#FDE68A]',
      text: 'text-[#B45309]',
      label: 'נדרש בירור',
      icon: HelpCircle,
    },
  };
  const cfg = styles[alignment];
  const Icon = cfg.icon;
  return (
    <span
      title={note}
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold whitespace-nowrap ${cfg.bg} ${cfg.text}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function FeedbackCard({ feedback }: { feedback: ExamAnswerFeedback }) {
  return (
    <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6E0D6] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E0D6]">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
              feedback.source === 'ai'
                ? 'bg-[#EEF4FB] text-[#1D4ED8]'
                : 'bg-[#F1F5F9] text-[#475569]'
            }`}
          >
            {feedback.source === 'ai' ? <Sparkles className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
            <span>{feedback.source === 'ai' ? 'משוב AI לימודי' : 'משוב מקומי'}</span>
          </span>
          <span className="text-xs text-[#64748B]">{feedback.scoreBasis}</span>
        </div>

        <div className="font-mono text-base font-bold text-[#5B3FD9] tabular-nums">
          ניקוד משוער: {feedback.estimatedScore} / {feedback.maxPoints}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0]/80 p-3.5 space-y-1.5">
          <div className="text-xs font-bold text-[#047857]">מה עשית היטב</div>
          <ul className="space-y-1 text-xs sm:text-sm text-[#064E3B] leading-relaxed">
            {feedback.goodPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="mt-0.5">·</span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA]/80 p-3.5 space-y-1.5">
          <div className="text-xs font-bold text-[#B91C1C]">מה חסר בתשובה</div>
          <ul className="space-y-1 text-xs sm:text-sm text-[#7F1D1D] leading-relaxed">
            {feedback.missingPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="mt-0.5">·</span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {feedback.textGroundingTip && (
        <div className="rounded-xl bg-[#EEF4FB] border border-[#BFDBFE]/80 p-3.5 text-xs sm:text-sm text-[#1E3A8A] leading-relaxed">
          <strong className="block text-xs mb-1">איך לבסס את התשובה על היצירה:</strong>
          {feedback.textGroundingTip}
        </div>
      )}

      {feedback.improvementSuggestion && (
        <div className="rounded-xl bg-[#F2EEFD] border border-[#DDD6FE] p-3.5 text-xs sm:text-sm text-[#1E1B4B] leading-relaxed">
          <strong className="block text-xs text-[#5B3FD9] mb-1">הצעה לשיפור:</strong>
          {feedback.improvementSuggestion}
        </div>
      )}

      {feedback.aiModelAnswer && (
        <div className="rounded-xl bg-white border border-[#BFDBFE] p-4 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF4FB] text-[#1D4ED8] text-[11px] font-bold">
            <Bot className="w-3.5 h-3.5" />
            <span>תשובה לדוגמה שנוצרה ע״י AI (אינה מחוון רשמי)</span>
          </div>
          <p className="text-sm text-[#1E1B4B] leading-[1.8] whitespace-pre-line">
            {feedback.aiModelAnswer}
          </p>
        </div>
      )}
    </div>
  );
}

interface RealExamQuestionCardProps {
  question: PastExamQuestion;
  exam?: PastExamPaper;
  savedAnswer: string;
  onChangeAnswer: (val: string) => void;
  onOpenPdf?: (exam: PastExamPaper, tab?: 'exam' | 'solution') => void;
  compactHeader?: boolean;
}

export function RealExamQuestionCard({
  question,
  exam,
  savedAnswer,
  onChangeAnswer,
  onOpenPdf,
}: RealExamQuestionCardProps) {
  const [showHint, setShowHint] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [loadingModelAi, setLoadingModelAi] = useState(false);
  const [feedback, setFeedback] = useState<ExamAnswerFeedback | null>(null);
  const [aiGeneratedSample, setAiGeneratedSample] = useState<string | null>(
    question.aiSampleAnswer || null
  );

  const handleGetFeedback = async () => {
    setLoadingFeedback(true);
    try {
      const result = await evaluateExamAnswer({
        question,
        studentAnswer: savedAnswer,
        isOfficialRubric: Boolean(exam?.isOfficialRubric),
        requestModelAnswer: false,
      });
      setFeedback(result);
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleToggleModel = async () => {
    const next = !showModel;
    setShowModel(next);
    if (next && !question.solutionGuideSummary && !aiGeneratedSample) {
      setLoadingModelAi(true);
      try {
        const result = await evaluateExamAnswer({
          question,
          studentAnswer: '',
          isOfficialRubric: Boolean(exam?.isOfficialRubric),
          requestModelAnswer: true,
        });
        if (result.aiModelAnswer) {
          setAiGeneratedSample(result.aiModelAnswer);
        }
      } finally {
        setLoadingModelAi(false);
      }
    }
  };

  return (
    <article className="bg-white border border-[#E6E0D6] rounded-3xl p-5 sm:p-6 space-y-4">
      {/* Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFEAE2]">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#475569]">
          <span className="font-mono px-2.5 py-1 rounded-lg bg-[#1E1B4B] text-white">
            {question.examCode}
          </span>
          <span className="text-[#1E1B4B]">
            {question.season} {question.yearHebrew} ({question.yearGregorian})
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[#5B3FD9]">שאלה {question.number}</span>
          <span aria-hidden="true">·</span>
          <span>{question.pointsLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#64748B]">{question.sectionTitle}</span>
        </div>

        <FocusAlignmentBadge alignment={question.focus2027} note={question.focusNote} />
      </div>

      {/* Verbatim Question Prompt */}
      <div className="space-y-2">
        {question.workLabel && (
          <div className="text-xs font-bold text-[#5B3FD9]">{question.workLabel}</div>
        )}
        <div className="rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] p-4 sm:p-5 text-sm sm:text-base text-[#1E1B4B] leading-[1.85] whitespace-pre-line font-serif">
          {question.prompt}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
          <span>
            מקור השאלה: <strong className="text-[#475569]">{question.sourceLabel}</strong>
          </span>
          {exam?.pdfUrl && onOpenPdf && (
            <button
              type="button"
              onClick={() => onOpenPdf(exam, 'exam')}
              className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-semibold cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>צפה בשאלון המקורי (PDF)</span>
            </button>
          )}
        </div>
        {question.focusNote && (
          <p className="text-[11px] text-[#64748B]">
            מיקוד תשפ״ז: {question.focusNote}
          </p>
        )}
        {question.needsManualReview && (
          <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 text-xs text-[#92400E]">
            חלק משאלה זו סומן לבדיקה ידנית מול קובץ השאלון המקורי.
          </div>
        )}
      </div>

      {/* Answer Textarea */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor={`ans-${question.id}`} className="font-bold text-[#1E1B4B]">
            התשובה שלך (נשמרת אוטומטית בדפדפן)
          </label>
          <span className="font-mono text-[#94A3B8] tabular-nums">
            {savedAnswer.trim() ? savedAnswer.trim().split(/\s+/).length : 0} מילים
          </span>
        </div>
        <textarea
          id={`ans-${question.id}`}
          rows={5}
          value={savedAnswer}
          onChange={(e) => onChangeAnswer(e.target.value)}
          placeholder="כתוב כאן את התשובה שלך לשאלת הבגרות — מומלץ לפתוח בתשובה ישירה, לבסס בפרטים מהיצירה ולהסביר אמצעים ספרותיים..."
          className="w-full p-4 rounded-2xl border border-[#E6E0D6] focus:border-[#5B3FD9] focus:outline-none text-sm sm:text-base text-[#1E1B4B] leading-relaxed bg-white"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            showHint
              ? 'bg-[#EEF4FB] text-[#1D4ED8]'
              : 'bg-[#FAF7F2] hover:bg-[#EEF4FB] text-[#334155]'
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          <span>{showHint ? 'הסתר רמז' : 'קבל רמז'}</span>
        </button>

        <button
          type="button"
          onClick={handleToggleModel}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            showModel
              ? 'bg-[#F2EEFD] text-[#5B3FD9]'
              : 'bg-[#FAF7F2] hover:bg-[#F2EEFD] text-[#334155]'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>{showModel ? 'הסתר תשובה לדוגמה' : 'הצג תשובה לדוגמה'}</span>
        </button>

        <button
          type="button"
          onClick={handleGetFeedback}
          disabled={loadingFeedback}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-l from-[#2563EB] to-[#5B3FD9] hover:opacity-95 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-opacity cursor-pointer whitespace-nowrap"
        >
          {loadingFeedback ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <MessageSquareText className="w-4 h-4" />
          )}
          <span>{loadingFeedback ? 'בודק תשובה...' : 'קבל משוב על התשובה'}</span>
        </button>
      </div>

      {/* Hint Panel */}
      {showHint && (
        <div className="rounded-2xl bg-[#EEF4FB] border border-[#BFDBFE] p-4 text-sm text-[#1E3A8A] leading-relaxed">
          <strong className="ml-1">רמז:</strong>
          {question.hint}
        </div>
      )}

      {/* Sample Answer / Yoel Geva Proposed Solution Panel */}
      {showModel && (
        <div className="rounded-2xl bg-[#F7F5FC] border border-[#DDD6FE] p-4 sm:p-5 space-y-3">
          {question.solutionGuideSummary ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11px] font-bold">
                  {exam?.isOfficialRubric
                    ? 'מחוון רשמי מצורף'
                    : `הצעת פתרון מצורפת (${question.solutionGuideSource || 'יואל גבע'}) — לא מחוון רשמי`}
                </span>
                {exam?.solutionPdfUrl && onOpenPdf && (
                  <button
                    type="button"
                    onClick={() => onOpenPdf(exam, 'solution')}
                    className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    פתח את קובץ הפתרון המלא ←
                  </button>
                )}
              </div>
              <p className="text-sm text-[#1E1B4B] leading-[1.8] whitespace-pre-line">
                {question.solutionGuideSummary}
              </p>
            </div>
          ) : loadingModelAi ? (
            <div className="flex items-center gap-2 text-sm text-[#5B3FD9]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>מפיק תשובה לדוגמה מבוססת AI...</span>
            </div>
          ) : aiGeneratedSample ? (
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF4FB] border border-[#BFDBFE] text-[#1D4ED8] text-[11px] font-bold">
                <Bot className="w-3.5 h-3.5" />
                <span>תשובה לדוגמה שנוצרה ע״י AI — לא צורפה הצעת פתרון לשאלה זו</span>
              </span>
              <p className="text-sm text-[#1E1B4B] leading-[1.8] whitespace-pre-line">
                {aiGeneratedSample}
              </p>
            </div>
          ) : (
            <div className="text-sm text-[#475569] space-y-1">
              <p className="font-semibold text-[#1E1B4B]">לא צורפה הצעת פתרון לשאלה זו בקובצי PDF המצורפים.</p>
              <p>כדי להשוות את תשובתך, כתוב תשובה ולחץ על ״קבל משוב על התשובה״ לקבלת הערכה לימודית וטיפים לביסוס.</p>
            </div>
          )}
        </div>
      )}

      {/* Feedback Panel */}
      {feedback && <FeedbackCard feedback={feedback} />}
    </article>
  );
}

interface RealExamQuestionsSectionProps {
  workTitle: string;
  questions: PastExamQuestion[];
  exams: PastExamPaper[];
  onOpenPdf: (exam: PastExamPaper, tab?: 'exam' | 'solution') => void;
}

export function RealExamQuestionsSection({
  workTitle,
  questions,
  exams,
  onOpenPdf,
}: RealExamQuestionsSectionProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(() => loadSingleAnswers());
  const [onlyMatch, setOnlyMatch] = useState(false);

  useEffect(() => {
    saveSingleAnswers(answers);
  }, [answers]);

  if (questions.length === 0) return null;

  const visible = onlyMatch ? questions.filter((q) => q.focus2027 === 'match') : questions;
  const examById = new Map(exams.map((e) => [e.id, e]));

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
            שאלות בגרות אמיתיות
          </h2>
          <p className="text-sm text-[#64748B]">
            {questions.length} שאלות שיוחסו ליצירה ״{workTitle}״ מתוך שאלוני הבגרות שצירפת (נוסח מקורי).
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E6E0D6] text-xs font-semibold text-[#1E1B4B] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyMatch}
            onChange={(e) => setOnlyMatch(e.target.checked)}
            className="w-4 h-4 rounded accent-[#047857]"
          />
          <span>רק שאלות שמתאימות למיקוד שלי</span>
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-[#E6E0D6] rounded-3xl p-6 text-center text-sm text-[#64748B]">
          אין שאלות שסומנו כמתאימות למיקוד תשפ״ז ליצירה זו. הסירו את הסינון כדי לראות את כל השאלות.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((q) => (
            <RealExamQuestionCard
              key={q.id}
              question={q}
              exam={examById.get(q.examId)}
              savedAnswer={answers[q.id] || ''}
              onChangeAnswer={(val) => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
              onOpenPdf={onOpenPdf}
            />
          ))}
        </div>
      )}
    </section>
  );
}
