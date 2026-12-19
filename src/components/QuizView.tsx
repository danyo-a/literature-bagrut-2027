import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  FileQuestion,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/devicesAndQuizzes';
import type { AppView, ExamAttempt, QuizQuestion, UserProgress } from '../types/literature';

interface QuizViewProps {
  progress: UserProgress;
  onSaveAttempt: (attempt: ExamAttempt) => void;
  onNavigate: (view: AppView) => void;
}

type QuizTopic = 'all' | '8281' | '8282' | 'devices';
type QuizMode = 'setup' | 'running' | 'summary';

export function QuizView({ progress, onSaveAttempt, onNavigate }: QuizViewProps) {
  const [topic, setTopic] = useState<QuizTopic>('all');
  const [examModeType, setExamModeType] = useState<'practice' | 'final'>('practice');
  const [status, setStatus] = useState<QuizMode>('setup');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const availableQuestions = useMemo(() => {
    return QUIZ_QUESTIONS.filter((q) => {
      if (topic === 'all') return true;
      if (topic === 'devices') return q.category === 'devices';
      return q.exam === topic || q.exam === 'both';
    });
  }, [topic]);

  const topicLabels: Record<QuizTopic, string> = {
    all: 'מיקס מלא (כל הנושאים)',
    '8281': 'שאלון 8281',
    '8282': 'שאלון 8282',
    devices: 'אמצעים ספרותיים',
  };

  const startQuiz = (selectedMode: 'practice' | 'final') => {
    setExamModeType(selectedMode);
    const shuffled = [...availableQuestions].sort(() => Math.random() - 0.5);
    const subset = selectedMode === 'final' ? shuffled.slice(0, Math.min(10, shuffled.length)) : shuffled;
    setQuestions(subset);
    setAnswers({});
    setCurrentIdx(0);
    setStatus('running');
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (examModeType === 'practice' && answers[questionId] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const finishQuiz = () => {
    const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const totalCount = questions.length;
    const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    onSaveAttempt({
      id: `exam-${Date.now()}`,
      date: new Date().toLocaleDateString('he-IL'),
      mode: examModeType,
      score,
      correctCount,
      totalCount,
      topicLabel: topicLabels[topic],
    });
    setStatus('summary');
  };

  const activeQ = questions[currentIdx];
  const selectedAnswer = activeQ ? answers[activeQ.id] : undefined;
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 animate-soft-fade">
      {/* Header + Hub Links */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E1B4B]">
            תרגול ומבחנים
          </h1>
          <p className="text-sm sm:text-base text-[#64748B]">
            שאלות אמריקאיות עם משוב מיידי והסברים מבוססי טקסט, או מבחן מסכם עם ציון.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'devices' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#5B3FD9] text-xs sm:text-sm font-medium text-[#1E1B4B] cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-[#5B3FD9]" />
            <span>כרטיסיות זיכרון</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'questions' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#2563EB] text-xs sm:text-sm font-medium text-[#1E1B4B] cursor-pointer whitespace-nowrap"
          >
            <FileQuestion className="w-4 h-4 text-[#2563EB]" />
            <span>שאלות בגרות פתוחות</span>
          </button>
        </div>
      </div>

      {/* SETUP VIEW */}
      {status === 'setup' && (
        <div className="space-y-8">
          <div className="bg-white border border-[#E6E0D6] rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[#1E1B4B]">1. בחרו נושא לתרגול</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(['all', '8281', '8282', 'devices'] as QuizTopic[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`p-4 rounded-2xl border text-right transition-colors cursor-pointer ${
                      topic === t
                        ? 'bg-[#F1EDF8] border-[#5B3FD9] text-[#1E1B4B]'
                        : 'bg-[#FAF7F2] border-[#E6E0D6] text-[#475569] hover:border-[#5B3FD9]/40'
                    }`}
                  >
                    <div className="font-bold text-sm">{topicLabels[t]}</div>
                    <div className="text-xs text-[#64748B] mt-1 tabular-nums">
                      {
                        QUIZ_QUESTIONS.filter((q) => {
                          if (t === 'all') return true;
                          if (t === 'devices') return q.category === 'devices';
                          return q.exam === t || q.exam === 'both';
                        }).length
                      }{' '}
                      שאלות
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#EFEAE2]">
              <h2 className="text-lg font-bold text-[#1E1B4B]">2. בחרו מצב למידה</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => startQuiz('practice')}
                  className="p-5 rounded-2xl bg-[#5B3FD9] hover:bg-[#4C32BC] text-white text-right transition-colors cursor-pointer space-y-1.5"
                >
                  <div className="font-bold text-base">תרגול עם משוב מיידי</div>
                  <p className="text-xs sm:text-sm text-[#E9E4FF] leading-relaxed">
                    לאחר כל שאלה תראו מיד אם צדקתם ותקראו הסבר מפורט המבוסס על היצירה.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => startQuiz('final')}
                  className="p-5 rounded-2xl bg-[#1E1B4B] hover:bg-[#2E2A6B] text-white text-right transition-colors cursor-pointer space-y-1.5"
                >
                  <div className="font-bold text-base flex items-center gap-2">
                    <ClipboardCheck className="w-5 h-5" />
                    <span>מבחן מסכם עם ציון</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                    ענו על כל השאלות ברצף וקבלו ציון מספרי סופי עם פירוט והסבר לכל תשובה.
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Exam History */}
          {progress.examHistory.length > 0 && (
            <section className="bg-white border border-[#E6E0D6] rounded-3xl p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#1E1B4B]">היסטוריית מבחנים אחרונים</h2>
              <div className="divide-y divide-[#EFEAE2]">
                {progress.examHistory.slice(0, 6).map((h) => (
                  <div
                    key={h.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[#1E1B4B]">
                        {h.mode === 'final' ? 'מבחן מסכם' : 'תרגול'} · {h.topicLabel}
                      </div>
                      <div className="text-xs text-[#64748B] tabular-nums">
                        {h.date} · {h.correctCount}/{h.totalCount} תשובות נכונות
                      </div>
                    </div>
                    <div
                      className={`font-mono font-bold text-base tabular-nums ${
                        h.score >= 80
                          ? 'text-[#047857]'
                          : h.score >= 60
                          ? 'text-[#B45309]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {h.score}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* RUNNING VIEW */}
      {status === 'running' && activeQ && (
        <div className="bg-white border border-[#E6E0D6] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="font-semibold text-[#5B3FD9]">
              {activeQ.workTitle} · {examModeType === 'final' ? 'מבחן מסכם' : 'תרגול מיידי'}
            </div>
            <div className="font-mono text-[#64748B] tabular-nums">
              שאלה {currentIdx + 1} מתוך {questions.length}
            </div>
          </div>

          <div className="w-full h-2 rounded-full bg-[#F1EDF8] overflow-hidden">
            <div
              className="h-full bg-[#5B3FD9] rounded-full transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            />
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B] leading-snug">
            {activeQ.prompt}
          </h2>

          <div className="space-y-3">
            {activeQ.options.map((opt, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === activeQ.correctIndex;
              const showInstant = examModeType === 'practice' && selectedAnswer !== undefined;

              let style =
                'bg-[#FAF7F2] border-[#E6E0D6] text-[#1E1B4B] hover:border-[#5B3FD9]';
              if (showInstant) {
                if (isCorrect) {
                  style = 'bg-[#ECFDF5] border-[#047857] text-[#065F46]';
                } else if (isSelected && !isCorrect) {
                  style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                } else {
                  style = 'bg-[#FAF7F2] border-[#E6E0D6] text-[#64748B]';
                }
              } else if (isSelected) {
                style = 'bg-[#F1EDF8] border-[#5B3FD9] text-[#1E1B4B] font-semibold';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(activeQ.id, idx)}
                  className={`w-full text-right p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer ${style}`}
                >
                  <span className="text-sm sm:text-base leading-relaxed">{opt}</span>
                  {showInstant && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />
                  )}
                  {showInstant && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {examModeType === 'practice' && selectedAnswer !== undefined && (
            <div
              className={`rounded-2xl p-4 text-sm leading-relaxed space-y-1 ${
                selectedAnswer === activeQ.correctIndex
                  ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                  : 'bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]'
              }`}
            >
              <div className="font-bold">
                {selectedAnswer === activeQ.correctIndex ? 'תשובה נכונה!' : 'כמעט — שימו לב להסבר:'}
              </div>
              <p>{activeQ.explanation}</p>
            </div>
          )}

          <div className="pt-3 border-t border-[#EFEAE2] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStatus('setup')}
              className="text-sm font-medium text-[#64748B] hover:text-[#1E1B4B] cursor-pointer"
            >
              יציאה להגדרות
            </button>

            <div className="flex items-center gap-2">
              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#5B3FD9] hover:bg-[#4C32BC] text-white text-sm font-semibold cursor-pointer"
                >
                  <span>לשאלה הבאה</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishQuiz}
                  className="px-5 py-2.5 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold cursor-pointer"
                >
                  סיום וקבלת ציון ({answeredCount}/{questions.length})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUMMARY VIEW */}
      {status === 'summary' && (
        <div className="space-y-6">
          {(() => {
            const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
            const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
            return (
              <div className="bg-[#1E1B4B] text-white rounded-3xl p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#C4B5FD]">
                    תוצאות {examModeType === 'final' ? 'המבחן המסכם' : 'התרגול'} · {topicLabels[topic]}
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold tabular-nums">
                    ציון סופי: {score}
                  </h2>
                  <p className="text-sm text-[#CBD5E1] tabular-nums">
                    עניתם נכון על {correctCount} מתוך {questions.length} שאלות.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStatus('setup')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#1E1B4B] hover:bg-[#F1EDF8] font-semibold text-sm cursor-pointer self-start sm:self-auto"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>תרגול נוסף</span>
                </button>
              </div>
            );
          })()}

          <div className="space-y-4">
            <h3 className="font-serif text-2xl font-bold text-[#1E1B4B]">פירוט והסבר לכל תשובה</h3>
            {questions.map((q, idx) => {
              const userAns = answers[q.id];
              const isCorrect = userAns === q.correctIndex;
              return (
                <article
                  key={q.id}
                  className="bg-white border border-[#E6E0D6] rounded-2xl p-5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs text-[#64748B]">
                        שאלה {idx + 1} · {q.workTitle}
                      </div>
                      <h4 className="font-bold text-[#1E1B4B] text-base">{q.prompt}</h4>
                    </div>
                    <span
                      className={`text-xs font-bold shrink-0 inline-flex items-center gap-1 ${
                        isCorrect ? 'text-[#047857]' : 'text-[#DC2626]'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> נכון
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" /> שגוי
                        </>
                      )}
                    </span>
                  </div>
                  <div className="text-sm text-[#334155]">
                    <strong>התשובה שלך: </strong>
                    {userAns !== undefined ? q.options[userAns] : 'לא נענתה'}
                  </div>
                  {!isCorrect && (
                    <div className="text-sm text-[#047857]">
                      <strong>התשובה הנכונה: </strong>
                      {q.options[q.correctIndex]}
                    </div>
                  )}
                  <p className="text-sm text-[#475569] bg-[#FAF7F2] rounded-xl p-3 leading-relaxed">
                    {q.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
