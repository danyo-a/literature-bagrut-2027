import { useState } from 'react';
import { X } from 'lucide-react';
import type { ExamCode, Work, WorkCategory } from '../types/literature';
import { CATEGORY_LABELS } from '../types/literature';

interface WorkEditorModalProps {
  initialWork?: Work;
  onSave: (work: Work, isNew: boolean) => void;
  onClose: () => void;
}

export function WorkEditorModal({ initialWork, onSave, onClose }: WorkEditorModalProps) {
  const isNew = !initialWork;

  const [title, setTitle] = useState(initialWork?.title ?? '');
  const [author, setAuthor] = useState(initialWork?.author ?? '');
  const [category, setCategory] = useState<WorkCategory>(initialWork?.category ?? 'poetry');
  const [exam, setExam] = useState<ExamCode>(initialWork?.exam ?? '8281');
  const [sectionLabel, setSectionLabel] = useState(
    initialWork?.sectionLabel ?? '8281 · שירה · מותאם אישית'
  );
  const [summary, setSummary] = useState(initialWork?.summary ?? '');
  const [themesText, setThemesText] = useState(initialWork?.themes.join('\n') ?? '');
  const [endingAnalysis, setEndingAnalysis] = useState(initialWork?.endingAnalysis ?? '');
  const [bagrutPointsText, setBagrutPointsText] = useState(
    initialWork?.bagrutPoints.join('\n') ?? ''
  );
  const [selfPracticeText, setSelfPracticeText] = useState(
    initialWork?.selfPracticeQuestions.join('\n') ?? ''
  );
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !summary.trim()) {
      setError('אנא מלאו שם יצירה, מחבר/ת ותקציר.');
      return;
    }

    const work: Work = {
      id: initialWork?.id ?? `custom-${Date.now()}`,
      title: title.trim(),
      author: author.trim(),
      category,
      exam,
      sectionLabel:
        sectionLabel.trim() || `${exam === 'both' ? '8281 / 8282' : exam} · ${CATEGORY_LABELS[category]}`,
      syllabusNote: initialWork?.syllabusNote,
      isMandatoryFocus: initialWork?.isMandatoryFocus ?? false,
      isCustom: initialWork?.isCustom ?? isNew,
      summary: summary.trim(),
      characters: initialWork?.characters ?? [],
      themes: themesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      devices: initialWork?.devices ?? [],
      endingAnalysis: endingAnalysis.trim() || 'הוסיפו כאן ניתוח של סיום היצירה ומשמעותו.',
      bagrutPoints: bagrutPointsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      sampleQuestions: initialWork?.sampleQuestions ?? [],
      selfPracticeQuestions: selfPracticeText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    onSave(work, isNew);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E6E0D6] pb-3">
          <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">
            {isNew ? 'הוספת יצירה חדשה' : `עריכת היצירה: ${initialWork.title}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="w-9 h-9 rounded-xl border border-[#E6E0D6] flex items-center justify-center hover:bg-[#FAF7F2] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-[#1E1B4B]">שם היצירה *</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] focus:outline-none focus:border-[#5B3FD9] text-sm"
                placeholder="למשל: אדונית והרוכל"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-[#1E1B4B]">מחבר/ת *</span>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] focus:outline-none focus:border-[#5B3FD9] text-sm"
                placeholder="למשל: ש״י עגנון"
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-[#1E1B4B]">קטגוריה</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WorkCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] bg-white focus:outline-none focus:border-[#5B3FD9] text-sm"
              >
                <option value="poetry">שירה</option>
                <option value="short-story">סיפורים קצרים</option>
                <option value="novel">רומנים ונובלות</option>
                <option value="drama">דרמה</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-[#1E1B4B]">שאלון</span>
              <select
                value={exam}
                onChange={(e) => setExam(e.target.value as ExamCode)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] bg-white focus:outline-none focus:border-[#5B3FD9] text-sm"
              >
                <option value="8281">8281</option>
                <option value="8282">8282</option>
                <option value="both">8281 + 8282</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-[#1E1B4B]">תווית פרק</span>
              <input
                type="text"
                value={sectionLabel}
                onChange={(e) => setSectionLabel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] focus:outline-none focus:border-[#5B3FD9] text-sm"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#1E1B4B]">תקציר ברור *</span>
            <textarea
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] focus:outline-none focus:border-[#5B3FD9] text-sm leading-relaxed"
              placeholder="כתבו תקציר קצר בשפה ברורה לתלמידים..."
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#1E1B4B]">
              נושאים ורעיונות מרכזיים (שורה לכל נושא)
            </span>
            <textarea
              rows={3}
              value={themesText}
              onChange={(e) => setThemesText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] focus:outline-none focus:border-[#5B3FD9] text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-[#1E1B4B]">ניתוח הסיום</span>
            <textarea
              rows={2}
              value={endingAnalysis}
              onChange={(e) => setEndingAnalysis(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] focus:outline-none focus:border-[#5B3FD9] text-sm"
            />
          </label>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-[#1E1B4B]">
                נקודות חשובות לבגרות (שורה לכל נקודה)
              </span>
              <textarea
                rows={3}
                value={bagrutPointsText}
                onChange={(e) => setBagrutPointsText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] focus:outline-none focus:border-[#5B3FD9] text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-[#1E1B4B]">
                שאלות לתרגול עצמי (שורה לכל שאלה)
              </span>
              <textarea
                rows={3}
                value={selfPracticeText}
                onChange={(e) => setSelfPracticeText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D6] focus:outline-none focus:border-[#5B3FD9] text-sm"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6E0D6]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E6E0D6] text-sm font-medium text-[#475569] hover:bg-[#FAF7F2] cursor-pointer"
            >
              ביטול
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#5B3FD9] hover:bg-[#4C32BC] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {isNew ? 'שמור יצירה חדשה' : 'שמור שינויים'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
