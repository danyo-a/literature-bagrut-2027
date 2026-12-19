import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  Heart,
  MessageSquareText,
  Trash2,
} from 'lucide-react';
import { getQuestionsForWork } from '../data/pastExams';
import { RealExamQuestionsSection } from './RealExamQuestionsSection';
import type { PastExamPaper } from '../types/pastExams';
import type { AppView, UserProgress, Work } from '../types/literature';
import { CATEGORY_LABELS } from '../types/literature';

interface WorkDetailViewProps {
  work: Work;
  pastExams: PastExamPaper[];
  progress: UserProgress;
  onNavigate: (view: AppView) => void;
  onToggleFavorite: (id: string) => void;
  onToggleLearned: (id: string) => void;
  onEdit: (work: Work) => void;
  onDeleteCustom?: (id: string) => void;
  onOpenPdf: (exam: PastExamPaper, tab?: 'exam' | 'solution') => void;
  onAskTutor: (prompt: string, mode?: 'general' | 'simple' | 'practice' | 'feedback' | 'hint') => void;
}

export function WorkDetailView({
  work,
  pastExams,
  progress,
  onNavigate,
  onToggleFavorite,
  onToggleLearned,
  onEdit,
  onDeleteCustom,
  onOpenPdf,
  onAskTutor,
}: WorkDetailViewProps) {
  const realQuestions = getQuestionsForWork(pastExams, work.id);
  // Progressive reveal depth per question: 0 = hidden, 1 = hint, 2 = outline, 3 = full model answer
  const [revealStage, setRevealStage] = useState<Record<string, number>>({});

  const isFav = progress.favoriteWorkIds.includes(work.id);
  const isLearned = progress.learnedWorkIds.includes(work.id);

  const advanceReveal = (qid: string, next: number) => {
    setRevealStage((prev) => ({ ...prev, [qid]: prev[qid] === next ? 0 : next }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 animate-soft-fade">
      {/* Top Breadcrumb */}
      <button
        type="button"
        onClick={() => onNavigate({ name: 'works', category: work.category, filter: 'all' })}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#5B3FD9] transition-colors cursor-pointer"
      >
        <ArrowRight className="w-4 h-4" />
        <span>חזרה ל{CATEGORY_LABELS[work.category]}</span>
      </button>

      {/* Title Card */}
      <header className="bg-white border border-[#E6E0D6] rounded-3xl overflow-hidden">
        <div
          className={`bg-gradient-to-l ${
            work.isMandatoryFocus
              ? 'from-[#B45309] via-[#D97706] to-[#92400E]'
              : work.category === 'poetry'
              ? 'from-[#5B3FD9] via-[#6D4FE0] to-[#4338CA]'
              : work.category === 'short-story'
              ? 'from-[#2563EB] via-[#3B82F6] to-[#1D4ED8]'
              : work.category === 'drama'
              ? 'from-[#0F766E] via-[#0D9488] to-[#115E59]'
              : 'from-[#7E22CE] via-[#9333EA] to-[#581C87]'
          } px-6 sm:px-8 py-4 text-white flex flex-wrap items-center justify-between gap-3`}
        >
          <div className="text-xs sm:text-sm font-semibold text-white/95">
            {work.sectionLabel}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(work.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isFav
                  ? 'bg-white text-[#5B3FD9]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
              <span>{isFav ? 'במועדפות' : 'שמור למועדפות'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleLearned(work.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isLearned
                  ? 'bg-[#ECFDF5] text-[#047857]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isLearned ? 'סומן כנלמד' : 'סמן כנלמד'}</span>
            </button>

            <button
              type="button"
              onClick={() => onEdit(work)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>ערוך</span>
            </button>

            {work.isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustom(work.id)}
                className="inline-flex items-center justify-center p-1.5 rounded-xl bg-white/15 hover:bg-red-600 text-white transition-colors cursor-pointer"
                aria-label="מחק יצירה מותאמת"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-5">

        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E1B4B]">
            {work.title}
          </h1>
          <p className="text-lg text-[#475569] font-medium">{work.author}</p>
        </div>

        {(work.isMandatoryFocus || work.syllabusNote) && (
          <div
            className={`rounded-2xl p-4 text-sm leading-relaxed flex items-start gap-2.5 ${
              work.isMandatoryFocus
                ? 'bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E]'
                : 'bg-[#EEF4FB] border border-[#BFDBFE] text-[#1E3A8A]'
            }`}
          >
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{work.syllabusNote}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() =>
              onAskTutor(`הסבר לי בצורה פשוטה וברורה את היצירה "${work.title}" מאת ${work.author}.`, 'simple')
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B3FD9] hover:bg-[#4C32BC] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageSquareText className="w-4 h-4" />
            <span>בקש הסבר פשוט מהמורה</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onAskTutor(`תן לי שאלה פתוחה אחת בסגנון בגרות לתרגול על "${work.title}".`, 'practice')
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F1EDF8] hover:bg-[#E4DCF7] text-[#5B3FD9] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>תרגל שאלה פתוחה</span>
          </button>
        </div>
        </div>
      </header>

      {/* Summary */}
      <section className="bg-white border border-[#E6E0D6] rounded-3xl p-6 sm:p-7 space-y-3">
        <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">תקציר ברור</h2>
        <p className="text-base text-[#334155] leading-[1.8]">{work.summary}</p>
      </section>

      {/* Characters */}
      {work.characters.length > 0 && (
        <section className="bg-white border border-[#E6E0D6] rounded-3xl p-6 sm:p-7 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">
            {work.category === 'poetry' ? 'דובר, נמען ודמויות' : 'דמויות מרכזיות'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {work.characters.map((ch) => (
              <div
                key={ch.name}
                className="rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] p-4 space-y-1.5"
              >
                <div className="text-base font-bold text-[#1E1B4B]">{ch.name}</div>
                <div className="text-xs font-semibold text-[#5B3FD9]">{ch.role}</div>
                <p className="text-sm text-[#334155] leading-relaxed">{ch.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Themes & Ending */}
      <div className="grid md:grid-cols-2 gap-5">
        <section className="bg-white border border-[#E6E0D6] rounded-3xl p-6 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">נושאים ורעיונות מרכזיים</h2>
          <ul className="space-y-2.5 text-sm sm:text-base text-[#334155] leading-relaxed">
            {work.themes.map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="text-[#5B3FD9] font-bold mt-0.5">·</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white border border-[#E6E0D6] rounded-3xl p-6 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">ניתוח הסיום</h2>
          <p className="text-sm sm:text-base text-[#334155] leading-[1.75]">
            {work.endingAnalysis}
          </p>
        </section>
      </div>

      {/* Literary Devices */}
      {work.devices.length > 0 && (
        <section className="bg-white border border-[#E6E0D6] rounded-3xl p-6 sm:p-7 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">אמצעים ספרותיים ומשמעותם</h2>
          <div className="divide-y divide-[#EFEAE2]">
            {work.devices.map((d) => (
              <div key={d.name} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                <h3 className="text-base font-bold text-[#2563EB]">{d.name}</h3>
                <p className="text-sm text-[#475569]">
                  <strong className="text-[#1E1B4B]">איך זה מופיע: </strong>
                  {d.example}
                </p>
                <p className="text-sm text-[#334155]">
                  <strong className="text-[#1E1B4B]">משמעות: </strong>
                  {d.meaning}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Important Bagrut Points */}
      {work.bagrutPoints.length > 0 && (
        <section className="rounded-3xl bg-[#F1EDF8] border border-[#DDD6FE] p-6 sm:p-7 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">נקודות חשובות לבגרות</h2>
          <ul className="space-y-2.5 text-sm sm:text-base text-[#1E1B4B] leading-relaxed">
            {work.bagrutPoints.map((pt) => (
              <li key={pt} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#5B3FD9] mt-1 shrink-0" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-[#64748B] pt-2">
            שימו לב: הסיכומים באתר נועדו להבנה ולתרגול. לפני ציטוט ישיר במבחן בגרות, יש לוודא את המילים המדויקות בטקסט המקורי.
          </p>
        </section>
      )}

      {/* Sample Questions with Progressive Reveal */}
      {work.sampleQuestions.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">
            שאלות אפשריות עם חשיפה הדרגתית
          </h2>
          {work.sampleQuestions.map((q) => {
            const stage = revealStage[q.id] ?? 0;
            return (
              <article
                key={q.id}
                className="bg-white border border-[#E6E0D6] rounded-3xl p-6 space-y-4"
              >
                <div className="space-y-1.5">
                  {q.examTag && (
                    <div className="text-xs font-semibold text-[#5B3FD9]">{q.examTag}</div>
                  )}
                  <h3 className="text-base sm:text-lg font-bold text-[#1E1B4B] leading-relaxed">
                    {q.question}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => advanceReveal(q.id, 1)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      stage >= 1
                        ? 'bg-[#EEF4FB] text-[#2563EB]'
                        : 'bg-[#FAF7F2] text-[#475569] hover:bg-[#EEF4FB]'
                    }`}
                  >
                    1. הצג רמז
                  </button>
                  <button
                    type="button"
                    onClick={() => advanceReveal(q.id, 2)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      stage >= 2
                        ? 'bg-[#F1EDF8] text-[#5B3FD9]'
                        : 'bg-[#FAF7F2] text-[#475569] hover:bg-[#F1EDF8]'
                    }`}
                  >
                    2. ראשי פרקים
                  </button>
                  <button
                    type="button"
                    onClick={() => advanceReveal(q.id, 3)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      stage === 3
                        ? 'bg-[#5B3FD9] text-white'
                        : 'bg-[#FAF7F2] text-[#1E1B4B] hover:bg-[#E4DCF7]'
                    }`}
                  >
                    <span>3. תשובה מלאה לדוגמה</span>
                    {stage === 3 ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {stage >= 1 && (
                  <div className="rounded-2xl bg-[#EEF4FB] p-4 text-sm text-[#1E3A8A]">
                    <strong>רמז: </strong>
                    {q.hint}
                  </div>
                )}

                {stage >= 2 && (
                  <div className="rounded-2xl bg-[#F1EDF8] p-4 text-sm text-[#1E1B4B] space-y-1.5">
                    <strong>ראשי פרקים לתשובה:</strong>
                    <ul className="space-y-1 list-disc list-inside text-[#334155]">
                      {q.outline.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {stage >= 3 && (
                  <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6E0D6] p-4 sm:p-5 text-sm sm:text-base text-[#1E1B4B] leading-[1.8] space-y-2">
                    <div className="text-xs font-semibold text-[#047857]">תשובה מלאה לדוגמה</div>
                    <p>{q.modelAnswer}</p>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Real Past Bagrut Questions linked to this work */}
      {realQuestions.length > 0 && (
        <RealExamQuestionsSection
          workTitle={work.title}
          questions={realQuestions}
          exams={pastExams}
          onOpenPdf={onOpenPdf}
        />
      )}

      {/* Self Practice */}
      {work.selfPracticeQuestions.length > 0 && (
        <section className="bg-white border border-[#E6E0D6] rounded-3xl p-6 sm:p-7 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">שאלות לתרגול עצמי</h2>
          <div className="space-y-3">
            {work.selfPracticeQuestions.map((sq) => (
              <div
                key={sq}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#FAF7F2] p-4"
              >
                <p className="text-sm sm:text-base text-[#1E1B4B] leading-relaxed">{sq}</p>
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(`אני רוצה לתרגל את השאלה הזו על "${work.title}": ${sq} — תן לי רמז קצר לפני שאענה.`, 'hint')
                  }
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#5B3FD9] text-xs font-semibold text-[#5B3FD9] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  קבל רמז מהמורה
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
