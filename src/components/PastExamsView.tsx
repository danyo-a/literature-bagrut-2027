import { useMemo, useState } from 'react';
import {
  Download,
  FileCheck2,
  FileText,
  Filter,
  PlayCircle,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { getAllQuestions, loadSingleAnswers, saveSingleAnswers } from '../data/pastExams';
import { RealExamQuestionCard } from './RealExamQuestionsSection';
import type { ExamTopicKey, PastExamPaper } from '../types/pastExams';
import type { Work } from '../types/literature';

interface PastExamsViewProps {
  exams: PastExamPaper[];
  works: Work[];
  onStartSolver: (examId: string) => void;
  onOpenPdf: (exam: PastExamPaper, tab?: 'exam' | 'solution') => void;
  onOpenAddModal: () => void;
  onDeleteCustomExam: (examId: string) => void;
}

const TOPIC_LABELS: Record<ExamTopicKey | 'all', string> = {
  all: 'כל הנושאים',
  'short-story': 'סיפור קצר',
  drama: 'דרמה',
  novel: 'רומן ונובלה',
  poetry: 'שירה',
};

export function PastExamsView({
  exams,
  onStartSolver,
  onOpenPdf,
  onOpenAddModal,
  onDeleteCustomExam,
}: PastExamsViewProps) {
  const [activeTab, setActiveTab] = useState<'library' | 'questions'>('library');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [filterSeason, setFilterSeason] = useState<'all' | 'קיץ' | 'חורף'>('all');
  const [filterCode, setFilterCode] = useState<'all' | '8281' | '8282'>('all');
  const [filterTopic, setFilterTopic] = useState<ExamTopicKey | 'all'>('all');
  const [onlyFocus2027, setOnlyFocus2027] = useState(false);

  const [singleAnswers, setSingleAnswers] = useState<Record<string, string>>(() =>
    loadSingleAnswers()
  );

  const updateSingleAnswer = (qid: string, val: string) => {
    setSingleAnswers((prev) => {
      const next = { ...prev, [qid]: val };
      saveSingleAnswers(next);
      return next;
    });
  };

  const availableYears = useMemo(
    () => Array.from(new Set(exams.map((e) => String(e.yearGregorian)))).sort((a, b) => Number(b) - Number(a)),
    [exams]
  );

  const allQuestions = useMemo(() => getAllQuestions(exams), [exams]);
  const examById = useMemo(() => new Map(exams.map((e) => [e.id, e])), [exams]);

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exams.filter((exam) => {
      if (filterYear !== 'all' && String(exam.yearGregorian) !== filterYear) return false;
      if (filterSeason !== 'all' && exam.season !== filterSeason) return false;
      if (filterCode !== 'all' && exam.examCode !== filterCode) return false;
      if (filterTopic !== 'all' && !exam.sections.some((s) => s.topicKey === filterTopic)) return false;
      if (onlyFocus2027) {
        const hasMatchingQ = exam.sections.some((s) =>
          s.questions.some((item) => item.focus2027 === 'match')
        );
        if (!hasMatchingQ) return false;
      }
      if (!q) return true;
      return (
        exam.title.toLowerCase().includes(q) ||
        exam.examCode.includes(q) ||
        exam.yearHebrew.toLowerCase().includes(q) ||
        exam.topicsLabel.some((t) => t.toLowerCase().includes(q)) ||
        exam.sections.some((s) =>
          s.questions.some(
            (item) =>
              item.workLabel.toLowerCase().includes(q) || item.prompt.toLowerCase().includes(q)
          )
        )
      );
    });
  }, [exams, searchQuery, filterYear, filterSeason, filterCode, filterTopic, onlyFocus2027]);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allQuestions.filter((item) => {
      if (filterYear !== 'all' && String(item.yearGregorian) !== filterYear) return false;
      if (filterSeason !== 'all' && item.season !== filterSeason) return false;
      if (filterCode !== 'all' && item.examCode !== filterCode) return false;
      if (filterTopic !== 'all' && item.topicKey !== filterTopic) return false;
      if (onlyFocus2027 && item.focus2027 !== 'match') return false;
      if (!q) return true;
      return (
        item.prompt.toLowerCase().includes(q) ||
        item.workLabel.toLowerCase().includes(q) ||
        item.sectionTitle.toLowerCase().includes(q) ||
        item.examCode.includes(q)
      );
    });
  }, [allQuestions, searchQuery, filterYear, filterSeason, filterCode, filterTopic, onlyFocus2027]);

  const matchCount = useMemo(
    () => allQuestions.filter((q) => q.focus2027 === 'match').length,
    [allQuestions]
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-soft-fade">
      {/* Header */}
      <header className="rounded-3xl bg-white border border-[#E6E0D6] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-bold text-[#5B3FD9] flex flex-wrap items-center gap-2">
            <span>ספרות כללי</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{exams.length} שאלונים</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{allQuestions.length} שאלות שנקלטו ({matchCount} מתאימות למיקוד תשפ״ז)</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E1B4B]">
            בגרויות משנים קודמות
          </h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            ספריית שאלונים רשמיים שצירפתם, צפייה והורדה של קובצי המקור והצעות הפתרון (יואל גבע), פתרון שאלון מלא בתוך האתר ובדיקת התאמה אוטומטית למיקוד תשפ״ז 2027.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-l from-[#2563EB] to-[#5B3FD9] hover:opacity-95 text-white text-sm font-semibold cursor-pointer shrink-0 whitespace-nowrap self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>הוסף שאלון / מחוון</span>
        </button>
      </header>

      {/* Honest Rubric Notice */}
      <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 text-xs sm:text-sm text-[#92400E] leading-relaxed">
        <strong>שקיפות לגבי פתרונות ומשוב:</strong> קובצי הפתרון שצורפו הם הצעות פתרון (מאת אורן איזנברג / יואל גבע) ואינם מחוונים רשמיים של משרד החינוך. בהתאם לכך, כל ציון הניתן במשוב הוא <strong>ניקוד משוער בלבד</strong>.
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E6E0D6] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('library')}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'library'
              ? 'bg-[#5B3FD9] text-white'
              : 'bg-white border border-[#E6E0D6] text-[#475569] hover:text-[#1E1B4B]'
          }`}
        >
          ספריית שאלונים ({filteredExams.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('questions')}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'questions'
              ? 'bg-[#5B3FD9] text-white'
              : 'bg-white border border-[#E6E0D6] text-[#475569] hover:text-[#1E1B4B]'
          }`}
        >
          מאגר שאלות אמיתיות ({filteredQuestions.length})
        </button>
      </div>

      {/* Filters Bar */}
      <section className="rounded-2xl bg-white border border-[#E6E0D6] p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#64748B]">
          <Filter className="w-3.5 h-3.5" />
          <span>חיפוש וסינון</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="חפש לפי יצירה, שאלה, מועד או סמל שאלון..."
              className="w-full h-10 pr-9 pl-3 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] focus:border-[#5B3FD9] focus:outline-none text-sm text-[#1E1B4B]"
            />
          </div>

          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            aria-label="סינון לפי שנה"
            className="h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] text-sm text-[#1E1B4B]"
          >
            <option value="all">כל השנים</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            value={filterSeason}
            onChange={(e) => setFilterSeason(e.target.value as 'all' | 'קיץ' | 'חורף')}
            aria-label="סינון לפי מועד"
            className="h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] text-sm text-[#1E1B4B]"
          >
            <option value="all">כל המועדים</option>
            <option value="קיץ">קיץ</option>
            <option value="חורף">חורף</option>
          </select>

          <select
            value={filterCode}
            onChange={(e) => setFilterCode(e.target.value as 'all' | '8281' | '8282')}
            aria-label="סינון לפי שאלון"
            className="h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] text-sm text-[#1E1B4B]"
          >
            <option value="all">כל השאלונים (8281 / 8282)</option>
            <option value="8281">שאלון 8281</option>
            <option value="8282">שאלון 8282</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'short-story', 'drama', 'novel', 'poetry'] as const).map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setFilterTopic(topic)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filterTopic === topic
                    ? 'bg-[#1E1B4B] text-white'
                    : 'bg-[#FAF7F2] text-[#475569] hover:bg-[#F2EEFD]'
                }`}
              >
                {TOPIC_LABELS[topic]}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-bold text-[#047857] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyFocus2027}
              onChange={(e) => setOnlyFocus2027(e.target.checked)}
              className="w-4 h-4 rounded accent-[#047857]"
            />
            <span>רק שאלות שמתאימות למיקוד שלי (תשפ״ז)</span>
          </label>
        </div>
      </section>

      {/* TAB 1: EXAM LIBRARY */}
      {activeTab === 'library' && (
        <div className="grid md:grid-cols-2 gap-5">
          {filteredExams.length === 0 ? (
            <div className="md:col-span-2 bg-white border border-[#E6E0D6] rounded-3xl p-10 text-center text-sm text-[#64748B]">
              לא נמצאו שאלונים התואמים לסינון שבחרתם.
            </div>
          ) : (
            filteredExams.map((exam) => {
              const extractedCount = exam.sections.reduce((acc, s) => acc + s.questions.length, 0);
              const matchInExam = exam.sections.reduce(
                (acc, s) => acc + s.questions.filter((q) => q.focus2027 === 'match').length,
                0
              );
              const is8281 = exam.examCode === '8281';

              return (
                <article
                  key={exam.id}
                  className="bg-white border border-[#E6E0D6] rounded-3xl overflow-hidden flex flex-col justify-between transition-all hover:border-[#5B3FD9]/50"
                >
                  <div>
                    <div
                      className={`px-6 py-4 text-white bg-gradient-to-l ${
                        is8281
                          ? 'from-[#2563EB] via-[#4338CA] to-[#5B3FD9]'
                          : 'from-[#0F766E] via-[#0D9488] to-[#115E59]'
                      } flex items-center justify-between gap-3`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-sm font-bold bg-white/20 px-2.5 py-1 rounded-lg">
                          {exam.examCode}
                        </span>
                        <span className="text-sm font-bold">
                          {exam.season} {exam.yearHebrew} ({exam.yearGregorian})
                        </span>
                      </div>

                      {exam.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomExam(exam.id)}
                          aria-label="מחק שאלון מותאם"
                          className="p-1.5 rounded-lg bg-white/15 hover:bg-red-600 text-white cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="p-6 space-y-4">
                      <div className="space-y-1">
                        <h2 className="font-serif text-xl font-bold text-[#1E1B4B]">
                          {exam.title}
                        </h2>
                        <p className="text-xs text-[#64748B]">
                          משך בחינה: {exam.durationLabel} · {exam.requiredSectionsRule}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {exam.topicsLabel.map((t) => (
                          <span
                            key={t}
                            className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#EFEAE2] text-[#334155] font-medium"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569] tabular-nums">
                        <span>
                          <strong className="text-[#1E1B4B]">{extractedCount}</strong> שאלות לתרגול באתר
                          {exam.totalQuestionsCount > extractedCount
                            ? ` (מתוך ${exam.totalQuestionsCount} בחוברת המלאה)`
                            : ''}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#047857] font-semibold">
                          {matchInExam} מתאימות למיקוד תשפ״ז
                        </span>
                      </div>

                      {exam.solutionPdfUrl && (
                        <div className="text-[11px] text-[#0F766E] font-semibold flex items-center gap-1.5">
                          <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {exam.isOfficialRubric
                              ? 'כולל מחוון רשמי מצורף'
                              : `כולל הצעת פתרון (${exam.solutionSourceLabel || 'יואל גבע'}) — לא מחוון רשמי`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-1 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onStartSolver(exam.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#5B3FD9] hover:bg-[#4C32BC] text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>פתרון באתר</span>
                    </button>

                    {exam.pdfUrl && (
                      <button
                        type="button"
                        onClick={() => onOpenPdf(exam, 'exam')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] hover:border-[#5B3FD9] text-[#1E1B4B] text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-4 h-4 text-[#5B3FD9]" />
                        <span>צפייה בשאלון</span>
                      </button>
                    )}

                    {exam.pdfUrl && (
                      <a
                        href={exam.pdfUrl}
                        download
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#2563EB] text-[#334155] text-xs font-semibold whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>הורדת השאלון המקורי</span>
                      </a>
                    )}

                    {exam.solutionPdfUrl && (
                      <button
                        type="button"
                        onClick={() => onOpenPdf(exam, 'solution')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EAF8F6] border border-[#99F6E4] text-[#0F766E] text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>הצעת פתרון</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: ALL REAL QUESTIONS BANK */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="bg-white border border-[#E6E0D6] rounded-3xl p-10 text-center text-sm text-[#64748B]">
              לא נמצאו שאלות התואמות לסינון שבחרתם.
            </div>
          ) : (
            filteredQuestions.map((q) => (
              <RealExamQuestionCard
                key={q.id}
                question={q}
                exam={examById.get(q.examId)}
                savedAnswer={singleAnswers[q.id] || ''}
                onChangeAnswer={(val) => updateSingleAnswer(q.id, val)}
                onOpenPdf={onOpenPdf}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
