import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, ArrowLeft, ListChecks, Search, Sparkles, X } from 'lucide-react';
import { LITERARY_DEVICES } from '../data/devicesAndQuizzes';
import { getAllQuestions } from '../data/pastExams';
import { SYLLABUS_EXAMS } from '../data/syllabusData';
import type { PastExamPaper } from '../types/pastExams';
import type { AppView, Work } from '../types/literature';
import { CATEGORY_THEMES } from '../utils/theme';

interface QuickSearchModalProps {
  open: boolean;
  works: Work[];
  pastExams: PastExamPaper[];
  onClose: () => void;
  onNavigate: (view: AppView) => void;
}

export function QuickSearchModal({ open, works, pastExams, onClose, onNavigate }: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        works: works.filter((w) => w.isMandatoryFocus).concat(works.filter((w) => !w.isMandatoryFocus)).slice(0, 6),
        devices: LITERARY_DEVICES.slice(0, 4),
        syllabus: [] as { id: string; exam: '8281' | '8282'; text: string; included: boolean }[],
        pastQuestions: [] as ReturnType<typeof getAllQuestions>,
      };
    }

    const matchingWorks = works
      .filter(
        (w) =>
          w.title.toLowerCase().includes(q) ||
          w.author.toLowerCase().includes(q) ||
          w.sectionLabel.toLowerCase().includes(q) ||
          w.themes.some((t) => t.toLowerCase().includes(q)) ||
          w.summary.toLowerCase().includes(q)
      )
      .slice(0, 8);

    const matchingDevices = LITERARY_DEVICES.filter(
      (d) =>
        d.term.toLowerCase().includes(q) ||
        d.definition.toLowerCase().includes(q) ||
        d.group.toLowerCase().includes(q)
    ).slice(0, 5);

    const matchingSyllabus = (['8281', '8282'] as const)
      .flatMap((code) =>
        SYLLABUS_EXAMS[code].sections.flatMap((s) =>
          s.rows
            .filter((r) => r.text.toLowerCase().includes(q))
            .map((r) => ({ id: r.id, exam: code, text: r.text, included: r.included }))
        )
      )
      .slice(0, 5);

    const matchingPastQuestions = getAllQuestions(pastExams)
      .filter(
        (pq) =>
          pq.workLabel.toLowerCase().includes(q) ||
          pq.prompt.toLowerCase().includes(q) ||
          pq.examCode.includes(q)
      )
      .slice(0, 5);

    return {
      works: matchingWorks,
      devices: matchingDevices,
      syllabus: matchingSyllabus,
      pastQuestions: matchingPastQuestions,
    };
  }, [query, works, pastExams]);

  if (!open) return null;

  const hasResults =
    results.works.length > 0 ||
    results.devices.length > 0 ||
    results.syllabus.length > 0 ||
    results.pastQuestions.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#E6E0D6] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[78vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3.5 border-b border-[#EFEAE2] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#5B3FD9] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="חפשו יצירה, מחבר/ת, סעיף במיקוד או אמצעי ספרותי..."
            className="flex-1 text-base text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור חיפוש"
            className="w-8 h-8 rounded-lg hover:bg-[#FAF7F2] flex items-center justify-center text-[#64748B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-3 space-y-4">
          {!hasResults ? (
            <p className="text-sm text-[#64748B] py-8 text-center">
              לא נמצאו תוצאות עבור ״{query}״. נסו שם יצירה, מחבר או מושג אחר.
            </p>
          ) : (
            <>
              {results.works.length > 0 && (
                <div className="space-y-1">
                  <div className="px-3 text-xs font-bold text-[#94A3B8]">
                    {query.trim() ? 'יצירות תואמות' : 'יצירות מומלצות להתחלה'}
                  </div>
                  {results.works.map((w) => {
                    const theme = CATEGORY_THEMES[w.category];
                    const Icon = theme.icon;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate({ name: 'work', id: w.id });
                        }}
                        className="w-full px-3 py-2.5 rounded-xl hover:bg-[#FAF7F2] flex items-center justify-between gap-3 text-right transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`w-9 h-9 rounded-xl ${theme.iconBg} flex items-center justify-center shrink-0`}>
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#1E1B4B] truncate">
                              {w.title}
                            </div>
                            <div className="text-xs text-[#64748B] truncate">
                              {w.author} · {w.sectionLabel}
                            </div>
                          </div>
                        </div>
                        <ArrowLeft className="w-4 h-4 text-[#94A3B8] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}

              {results.devices.length > 0 && (
                <div className="space-y-1">
                  <div className="px-3 text-xs font-bold text-[#94A3B8]">אמצעים ספרותיים</div>
                  {results.devices.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate({ name: 'devices' });
                      }}
                      className="w-full px-3 py-2.5 rounded-xl hover:bg-[#EEF4FB] flex items-center justify-between gap-3 text-right transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#EEF4FB] text-[#2563EB] flex items-center justify-center shrink-0">
                          <Sparkles className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#1E1B4B]">{d.term}</div>
                          <div className="text-xs text-[#64748B] truncate">{d.definition}</div>
                        </div>
                      </div>
                      <ArrowLeft className="w-4 h-4 text-[#94A3B8] shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              {results.syllabus.length > 0 && (
                <div className="space-y-1">
                  <div className="px-3 text-xs font-bold text-[#94A3B8]">סעיפים במיקוד תשפ״ז</div>
                  {results.syllabus.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate({ name: 'focus', exam: s.exam });
                      }}
                      className="w-full px-3 py-2.5 rounded-xl hover:bg-[#FAF7F2] flex items-center justify-between gap-3 text-right transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#F2EEFD] text-[#5B3FD9] flex items-center justify-center shrink-0">
                          <ListChecks className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#1E1B4B] truncate">{s.text}</div>
                          <div className="text-xs text-[#64748B]">
                            שאלון {s.exam} · {s.included ? 'כלול במיקוד' : 'לא כלול'}
                          </div>
                        </div>
                      </div>
                      <ArrowLeft className="w-4 h-4 text-[#94A3B8] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
              {results.pastQuestions.length > 0 && (
                <div className="space-y-1">
                  <div className="px-3 text-xs font-bold text-[#94A3B8]">
                    שאלות בגרות משנים קודמות
                  </div>
                  {results.pastQuestions.map((pq) => (
                    <button
                      key={pq.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate({ name: 'exam-solver', examId: pq.examId });
                      }}
                      className="w-full px-3 py-2.5 rounded-xl hover:bg-[#EAF8F6] flex items-center justify-between gap-3 text-right transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#EAF8F6] text-[#0F766E] flex items-center justify-center shrink-0">
                          <Archive className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#1E1B4B] truncate">
                            {pq.workLabel} — שאלה {pq.number}
                          </div>
                          <div className="text-xs text-[#64748B] truncate">
                            שאלון {pq.examCode} · {pq.season} {pq.yearHebrew}
                          </div>
                        </div>
                      </div>
                      <ArrowLeft className="w-4 h-4 text-[#94A3B8] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
