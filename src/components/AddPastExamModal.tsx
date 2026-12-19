import { useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type {
  ExamTopicKey,
  FocusAlignment,
  PastExamPaper,
  PastExamQuestion,
  PastExamSection,
} from '../types/pastExams';
import type { Work } from '../types/literature';

interface AddPastExamModalProps {
  works: Work[];
  onSave: (exam: PastExamPaper) => void;
  onClose: () => void;
}

interface DraftQuestion {
  tempId: string;
  number: string;
  topicKey: ExamTopicKey;
  workLabel: string;
  linkedWorkId: string;
  points: string;
  prompt: string;
  hint: string;
  solutionGuideSummary: string;
  focus2027: FocusAlignment;
  focusNote: string;
}

const TOPIC_LABELS: Record<ExamTopicKey, string> = {
  'short-story': 'סיפור קצר',
  drama: 'דרמה',
  novel: 'רומן ונובלה',
  poetry: 'שירה',
};

export function AddPastExamModal({ works, onSave, onClose }: AddPastExamModalProps) {
  const [examCode, setExamCode] = useState<'8281' | '8282'>('8281');
  const [season, setSeason] = useState<'קיץ' | 'חורף'>('קיץ');
  const [yearHebrew, setYearHebrew] = useState('תשפ״ז');
  const [yearGregorian, setYearGregorian] = useState('2027');
  const [sourceLabel, setSourceLabel] = useState('הוזן ידנית ע״י המשתמש');
  const [solutionSourceLabel, setSolutionSourceLabel] = useState('');
  const [isOfficialRubric, setIsOfficialRubric] = useState(false);
  const [instructionsText, setInstructionsText] = useState(
    'ענו על השאלות בהתאם להנחיות השאלון המקורי ושימו לב לבסס כל טענה על היצירה.'
  );
  const [error, setError] = useState('');

  const [questions, setQuestions] = useState<DraftQuestion[]>([
    {
      tempId: 'q-1',
      number: '1',
      topicKey: 'short-story',
      workLabel: '',
      linkedWorkId: '',
      points: examCode === '8281' ? '33.3' : '30',
      prompt: '',
      hint: '',
      solutionGuideSummary: '',
      focus2027: 'unclear',
      focusNote: 'נוסף ידנית — מומלץ לאמת התאמה למיקוד תשפ״ז.',
    },
  ]);

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        tempId: `q-${Date.now()}-${prev.length}`,
        number: String(prev.length + 1),
        topicKey: 'poetry',
        workLabel: '',
        linkedWorkId: '',
        points: examCode === '8281' ? '33.3' : '30',
        prompt: '',
        hint: '',
        solutionGuideSummary: '',
        focus2027: 'unclear',
        focusNote: 'נוסף ידנית — מומלץ לאמת התאמה למיקוד תשפ״ז.',
      },
    ]);
  };

  const updateQuestion = (tempId: string, patch: Partial<DraftQuestion>) => {
    setQuestions((prev) => prev.map((q) => (q.tempId === tempId ? { ...q, ...patch } : q)));
  };

  const removeQuestion = (tempId: string) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((q) => q.tempId !== tempId));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validQuestions = questions.filter((q) => q.prompt.trim().length >= 5);
    if (validQuestions.length === 0) {
      setError('יש להזין לפחות שאלה אחת עם נוסח ברור.');
      return;
    }

    const examId = `custom-${examCode}-${Date.now()}`;
    const yearNum = Number(yearGregorian) || 2027;

    // Group questions into sections by topicKey
    const sectionsByTopic = new Map<ExamTopicKey, PastExamQuestion[]>();
    for (const q of validQuestions) {
      const pts = Number(q.points) || (examCode === '8281' ? 33.3 : 30);
      const item: PastExamQuestion = {
        id: `${examId}-q-${q.number}-${q.tempId}`,
        examId,
        examCode,
        yearHebrew: yearHebrew.trim() || 'תשפ״ז',
        yearGregorian: yearNum,
        season,
        sectionId: `${examId}-sec-${q.topicKey}`,
        sectionTitle: TOPIC_LABELS[q.topicKey],
        topicKey: q.topicKey,
        number: q.number.trim() || '1',
        points: pts,
        pointsLabel: `${pts} נקודות`,
        workLabel: q.workLabel.trim() || TOPIC_LABELS[q.topicKey],
        linkedWorkIds: q.linkedWorkId ? [q.linkedWorkId] : [],
        prompt: q.prompt.trim(),
        sourceLabel: sourceLabel.trim() || 'הוזן ידנית',
        focus2027: q.focus2027,
        focusNote: q.focusNote.trim() || 'הוגדר בעת הוספה ידנית.',
        hint: q.hint.trim() || 'קראו היטב את כל חלקי השאלה ובססו את התשובה על פרטים מן היצירה.',
        solutionGuideSummary: q.solutionGuideSummary.trim() || undefined,
        solutionGuideSource: q.solutionGuideSummary.trim()
          ? solutionSourceLabel.trim() || (isOfficialRubric ? 'מחוון רשמי שהוזן ידנית' : 'הצעת פתרון שהוזנה ידנית')
          : undefined,
      };
      const arr = sectionsByTopic.get(q.topicKey) || [];
      arr.push(item);
      sectionsByTopic.set(q.topicKey, arr);
    }

    const sections: PastExamSection[] = Array.from(sectionsByTopic.entries()).map(
      ([topicKey, qs]) => ({
        id: `${examId}-sec-${topicKey}`,
        topicKey,
        title: TOPIC_LABELS[topicKey],
        instructions: `שאלות שהוזנו בפרק ${TOPIC_LABELS[topicKey]}.`,
        requiredCount: Math.min(qs.length, examCode === '8282' && topicKey === 'poetry' ? 2 : 1),
        pointsPerSection: examCode === '8281' ? 33.33 : topicKey === 'poetry' ? 60 : 40,
        mandatory: examCode === '8282' && topicKey === 'poetry',
        questions: qs,
      })
    );

    const newExam: PastExamPaper = {
      id: examId,
      examCode,
      yearHebrew: yearHebrew.trim() || 'תשפ״ז',
      yearGregorian: yearNum,
      season,
      title: `ספרות כללי ${examCode} — ${season} ${yearHebrew.trim() || 'תשפ״ז'} (מותאם)`,
      officialTitle: `שאלון ${examCode} · ${season} ${yearHebrew.trim()} (${yearNum})`,
      durationLabel: examCode === '8281' ? 'שעתיים וחצי' : 'שעה וחצי',
      durationMinutes: examCode === '8281' ? 150 : 90,
      topicsLabel: sections.map((s) => s.title),
      totalQuestionsCount: validQuestions.length,
      solutionSourceLabel: solutionSourceLabel.trim() || undefined,
      isOfficialRubric,
      instructions: instructionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      requiredSectionsRule: 'מותאם לפי השאלות שהוזנו לשאלון זה.',
      requiredSectionsCount: sections.length,
      sections,
      isCustom: true,
    };

    onSave(newExam);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl border border-[#E6E0D6] shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 bg-[#FAF7F2] border-b border-[#EFEAE2] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">
              הוספת שאלון בגרות / מחוון
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              הנתונים נשמרים בנפרד ממאגר היצירות, בדפדפן שלכם בלבד.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="w-9 h-9 rounded-xl bg-white border border-[#E6E0D6] flex items-center justify-center hover:bg-[#FEE2E2] hover:text-[#991B1B] cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 text-sm text-[#991B1B]">
              {error}
            </div>
          )}

          {/* Exam Metadata */}
          <div className="grid sm:grid-cols-4 gap-3">
            <label className="space-y-1 text-xs font-semibold text-[#475569]">
              <span>סמל שאלון</span>
              <select
                value={examCode}
                onChange={(e) => setExamCode(e.target.value as '8281' | '8282')}
                className="w-full h-10 px-3 rounded-xl border border-[#E6E0D6] bg-white text-sm text-[#1E1B4B]"
              >
                <option value="8281">8281</option>
                <option value="8282">8282</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#475569]">
              <span>מועד</span>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value as 'קיץ' | 'חורף')}
                className="w-full h-10 px-3 rounded-xl border border-[#E6E0D6] bg-white text-sm text-[#1E1B4B]"
              >
                <option value="קיץ">קיץ</option>
                <option value="חורף">חורף</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#475569]">
              <span>שנה עברית</span>
              <input
                type="text"
                value={yearHebrew}
                onChange={(e) => setYearHebrew(e.target.value)}
                placeholder="למשל: תשפ״ז"
                className="w-full h-10 px-3 rounded-xl border border-[#E6E0D6] text-sm text-[#1E1B4B]"
              />
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#475569]">
              <span>שנה לועזית</span>
              <input
                type="number"
                value={yearGregorian}
                onChange={(e) => setYearGregorian(e.target.value)}
                min={2015}
                max={2035}
                className="w-full h-10 px-3 rounded-xl border border-[#E6E0D6] text-sm font-mono text-[#1E1B4B]"
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-semibold text-[#475569]">
              <span>מקור השאלון</span>
              <input
                type="text"
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value)}
                placeholder="למשל: משרד החינוך / העלאת מורה"
                className="w-full h-10 px-3 rounded-xl border border-[#E6E0D6] text-sm text-[#1E1B4B]"
              />
            </label>

            <label className="space-y-1 text-xs font-semibold text-[#475569]">
              <span>מקור המחוון / הצעת הפתרון (אופציונלי)</span>
              <input
                type="text"
                value={solutionSourceLabel}
                onChange={(e) => setSolutionSourceLabel(e.target.value)}
                placeholder="למשל: מחוון משרד החינוך / סיכום כיתתי"
                className="w-full h-10 px-3 rounded-xl border border-[#E6E0D6] text-sm text-[#1E1B4B]"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#334155] cursor-pointer">
            <input
              type="checkbox"
              checked={isOfficialRubric}
              onChange={(e) => setIsOfficialRubric(e.target.checked)}
              className="w-4 h-4 rounded accent-[#5B3FD9]"
            />
            <span>הערות הפתרון מבוססות על מחוון רשמי של משרד החינוך</span>
          </label>

          <label className="block space-y-1 text-xs font-semibold text-[#475569]">
            <span>הוראות הבחינה (כל הוראה בשורה נפרדת)</span>
            <textarea
              rows={2}
              value={instructionsText}
              onChange={(e) => setInstructionsText(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#E6E0D6] text-sm text-[#1E1B4B]"
            />
          </label>

          {/* Questions List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#1E1B4B]">שאלות בשאלון</h3>
              <button
                type="button"
                onClick={addQuestion}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F2EEFD] hover:bg-[#E4DCF7] text-[#5B3FD9] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>הוסף שאלה</span>
              </button>
            </div>

            {questions.map((q, idx) => (
              <div
                key={q.tempId}
                className="rounded-2xl bg-[#FAF7F2] border border-[#E6E0D6] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5B3FD9]">שאלה #{idx + 1}</span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(q.tempId)}
                      className="text-[#991B1B] hover:bg-[#FEE2E2] p-1.5 rounded-lg cursor-pointer"
                      aria-label="הסר שאלה"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid sm:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={q.number}
                    onChange={(e) => updateQuestion(q.tempId, { number: e.target.value })}
                    placeholder="מס׳ שאלה"
                    className="h-9 px-3 rounded-lg border border-[#E6E0D6] bg-white text-xs text-[#1E1B4B]"
                  />
                  <select
                    value={q.topicKey}
                    onChange={(e) =>
                      updateQuestion(q.tempId, { topicKey: e.target.value as ExamTopicKey })
                    }
                    className="h-9 px-3 rounded-lg border border-[#E6E0D6] bg-white text-xs text-[#1E1B4B]"
                  >
                    <option value="short-story">סיפור קצר</option>
                    <option value="drama">דרמה</option>
                    <option value="novel">רומן ונובלה</option>
                    <option value="poetry">שירה</option>
                  </select>
                  <select
                    value={q.linkedWorkId}
                    onChange={(e) => {
                      const wid = e.target.value;
                      const w = works.find((item) => item.id === wid);
                      updateQuestion(q.tempId, {
                        linkedWorkId: wid,
                        workLabel: w ? `${w.title} / ${w.author}` : q.workLabel,
                      });
                    }}
                    className="h-9 px-3 rounded-lg border border-[#E6E0D6] bg-white text-xs text-[#1E1B4B]"
                  >
                    <option value="">קשר ליצירה באתר...</option>
                    {works.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.1"
                    value={q.points}
                    onChange={(e) => updateQuestion(q.tempId, { points: e.target.value })}
                    placeholder="ניקוד"
                    className="h-9 px-3 rounded-lg border border-[#E6E0D6] bg-white text-xs font-mono text-[#1E1B4B]"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={q.workLabel}
                    onChange={(e) => updateQuestion(q.tempId, { workLabel: e.target.value })}
                    placeholder="שם היצירה / הנושא בשאלון"
                    className="h-9 px-3 rounded-lg border border-[#E6E0D6] bg-white text-xs text-[#1E1B4B]"
                  />
                  <select
                    value={q.focus2027}
                    onChange={(e) =>
                      updateQuestion(q.tempId, { focus2027: e.target.value as FocusAlignment })
                    }
                    className="h-9 px-3 rounded-lg border border-[#E6E0D6] bg-white text-xs text-[#1E1B4B]"
                  >
                    <option value="unclear">התאמה למיקוד תשפ״ז: נדרש בירור</option>
                    <option value="match">התאמה למיקוד תשפ״ז: מתאים למיקוד</option>
                    <option value="out">התאמה למיקוד תשפ״ז: מחוץ למיקוד</option>
                  </select>
                </div>

                <textarea
                  rows={3}
                  value={q.prompt}
                  onChange={(e) => updateQuestion(q.tempId, { prompt: e.target.value })}
                  placeholder="נוסח השאלה המקורי כפי שמופיע בשאלון..."
                  className="w-full p-3 rounded-xl border border-[#E6E0D6] bg-white text-sm text-[#1E1B4B]"
                />

                <div className="grid sm:grid-cols-2 gap-2.5">
                  <textarea
                    rows={2}
                    value={q.hint}
                    onChange={(e) => updateQuestion(q.tempId, { hint: e.target.value })}
                    placeholder="רמז לתלמיד (אופציונלי)"
                    className="w-full p-2.5 rounded-xl border border-[#E6E0D6] bg-white text-xs text-[#1E1B4B]"
                  />
                  <textarea
                    rows={2}
                    value={q.solutionGuideSummary}
                    onChange={(e) =>
                      updateQuestion(q.tempId, { solutionGuideSummary: e.target.value })
                    }
                    placeholder="עיקרי המחוון / הצעת פתרון (אופציונלי)"
                    className="w-full p-2.5 rounded-xl border border-[#E6E0D6] bg-white text-xs text-[#1E1B4B]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#EFEAE2] bg-[#FAF7F2] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-[#E6E0D6] bg-white text-sm font-semibold text-[#475569] hover:text-[#1E1B4B] cursor-pointer"
          >
            ביטול
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#5B3FD9] hover:bg-[#4C32BC] text-white text-sm font-semibold cursor-pointer"
          >
            שמור שאלון בספרייה
          </button>
        </div>
      </form>
    </div>
  );
}
