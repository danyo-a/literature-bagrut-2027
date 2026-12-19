import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquareText } from 'lucide-react';
import type { AppView, Work } from '../types/literature';
import { CATEGORY_LABELS } from '../types/literature';

interface QuestionsViewProps {
  works: Work[];
  onNavigate: (view: AppView) => void;
  onAskTutor: (prompt: string, mode?: 'general' | 'simple' | 'practice' | 'feedback' | 'hint') => void;
}

export function QuestionsView({ works, onNavigate, onAskTutor }: QuestionsViewProps) {
  const [examFilter, setExamFilter] = useState<'all' | '8281' | '8282'>('all');
  const [revealStage, setRevealStage] = useState<Record<string, number>>({});

  const allQuestions = useMemo(() => {
    return works.flatMap((w) =>
      w.sampleQuestions
        .filter(() => {
          if (examFilter === 'all') return true;
          return w.exam === examFilter || w.exam === 'both';
        })
        .map((q) => ({ work: w, question: q }))
    );
  }, [works, examFilter]);

  const setStage = (id: string, stage: number) => {
    setRevealStage((prev) => ({ ...prev, [id]: prev[id] === stage ? 0 : stage }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 animate-soft-fade">
      <div className="space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E1B4B]">
          שאלות בגרות ומבנה הבחינה
        </h1>
        <p className="text-sm sm:text-base text-[#64748B]">
          תרגלו חשיפה הדרגתית של תשובות: קודם נסו לבד, אחר כך פתחו רמז, ראשי פרקים ובסוף תשובה מלאה לדוגמה.
        </p>
      </div>

      {/* Exam Structure Summary Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E6E0D6] rounded-3xl p-6 space-y-2.5">
          <div className="text-xs font-mono font-semibold text-[#5B3FD9]">8281 · ספרות כללי</div>
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">מבנה שאלון 8281</h2>
          <p className="text-sm text-[#334155] leading-relaxed">
            ארבעה נושאים: שירה (קובץ ב׳ + ז׳), סיפור קצר (עגנון, שני סיפורים עבריים וסיפור מתורגם — חובה להכיר ״חג מולד אחד״), דרמה (מחזה אחד), ורומן/נובלה (חובה להכיר ״1984״).
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'focus', exam: '8281' })}
            className="text-sm font-semibold text-[#5B3FD9] hover:underline cursor-pointer"
          >
            לרשימת המיקוד המלאה ל-8281 ←
          </button>
        </div>

        <div className="bg-white border border-[#E6E0D6] rounded-3xl p-6 space-y-2.5">
          <div className="text-xs font-mono font-semibold text-[#2563EB]">8282 · ספרות כללי</div>
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">מבנה שאלון 8282</h2>
          <p className="text-sm text-[#334155] leading-relaxed">
            פרק א׳ (שירה — חברה ישראלית בין שבר לאיחוי) הוא <strong className="text-[#1E1B4B]">חובה</strong>: 2 שאלות (2×30 = 60 נקודות). מבין פרק ב׳ (דרמה) ופרק ג׳ (ספר קריאה) בוחרים פרק <strong className="text-[#1E1B4B]">אחד</strong> ועונים על שאלה אחת (40 נקודות).
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'focus', exam: '8282' })}
            className="text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer"
          >
            לרשימת המיקוד המלאה ל-8282 ←
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-1 p-1 bg-white border border-[#E6E0D6] rounded-xl w-fit">
        {(['all', '8281', '8282'] as const).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setExamFilter(code)}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              examFilter === code
                ? 'bg-[#5B3FD9] text-white'
                : 'text-[#475569] hover:text-[#1E1B4B]'
            }`}
          >
            {code === 'all' ? 'כל השאלונים' : `שאלון ${code}`}
          </button>
        ))}
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {allQuestions.map(({ work, question }) => {
          const stage = revealStage[question.id] ?? 0;
          return (
            <article
              key={question.id}
              className="bg-white border border-[#E6E0D6] rounded-3xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'work', id: work.id })}
                  className="text-xs font-semibold text-[#5B3FD9] hover:underline cursor-pointer"
                >
                  {work.title} · {work.author} · {CATEGORY_LABELS[work.category]}
                </button>
                <span className="text-xs font-mono text-[#64748B]">
                  {question.examTag || work.exam}
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#1E1B4B] leading-relaxed">
                {question.question}
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStage(question.id, 1)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    stage >= 1
                      ? 'bg-[#EEF4FB] text-[#2563EB]'
                      : 'bg-[#FAF7F2] text-[#475569] hover:bg-[#EEF4FB]'
                  }`}
                >
                  רמז
                </button>
                <button
                  type="button"
                  onClick={() => setStage(question.id, 2)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    stage >= 2
                      ? 'bg-[#F1EDF8] text-[#5B3FD9]'
                      : 'bg-[#FAF7F2] text-[#475569] hover:bg-[#F1EDF8]'
                  }`}
                >
                  ראשי פרקים
                </button>
                <button
                  type="button"
                  onClick={() => setStage(question.id, 3)}
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    stage === 3
                      ? 'bg-[#5B3FD9] text-white'
                      : 'bg-[#FAF7F2] text-[#1E1B4B] hover:bg-[#E4DCF7]'
                  }`}
                >
                  <span>תשובה מלאה</span>
                  {stage === 3 ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      `אני רוצה לכתוב תשובה לשאלה הזו על "${work.title}": ${question.question}. תן לי משוב מבוסס טקסט כשאשלח אותה.`,
                      'feedback'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6E0D6] hover:border-[#5B3FD9] text-xs font-semibold text-[#1E1B4B] cursor-pointer"
                >
                  <MessageSquareText className="w-3.5 h-3.5 text-[#5B3FD9]" />
                  <span>קבל משוב מהמורה</span>
                </button>
              </div>

              {stage >= 1 && (
                <div className="rounded-2xl bg-[#EEF4FB] p-4 text-sm text-[#1E3A8A]">
                  <strong>רמז: </strong>
                  {question.hint}
                </div>
              )}
              {stage >= 2 && (
                <div className="rounded-2xl bg-[#F1EDF8] p-4 text-sm text-[#1E1B4B] space-y-1">
                  <strong>ראשי פרקים:</strong>
                  <ul className="list-disc list-inside space-y-1 text-[#334155]">
                    {question.outline.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
              {stage >= 3 && (
                <div className="rounded-2xl bg-[#FAF7F2] border border-[#E6E0D6] p-4 text-sm sm:text-base text-[#1E1B4B] leading-[1.8]">
                  {question.modelAnswer}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
