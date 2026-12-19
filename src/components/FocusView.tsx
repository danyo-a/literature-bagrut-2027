import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  X,
  XCircle,
} from 'lucide-react';
import { SYLLABUS_EXAMS } from '../data/syllabusData';
import type { AppView, UserProgress, Work } from '../types/literature';

interface FocusViewProps {
  initialExam?: '8281' | '8282';
  works: Work[];
  progress: UserProgress;
  onToggleSyllabusCheck: (rowId: string) => void;
  onNavigate: (view: AppView) => void;
}

const SHEET_IMAGES = [
  {
    src: '/assets/aistudio/_____1_6d9576cc.jpeg',
    label: 'שאלון 8281 — עמוד 1 (שירה)',
  },
  {
    src: '/assets/aistudio/_____2_b0778e3b.jpeg',
    label: 'שאלון 8281 — עמוד 2 (סיפור קצר, דרמה, רומן)',
  },
  {
    src: '/assets/aistudio/_____3_5011fbab.jpeg',
    label: 'שאלון 8282 — עמוד 5 (שירה, דרמה, ספר קריאה)',
  },
];

export function FocusView({
  initialExam = '8281',
  works,
  progress,
  onToggleSyllabusCheck,
  onNavigate,
}: FocusViewProps) {
  const [selectedExam, setSelectedExam] = useState<'8281' | '8282'>(initialExam);
  const [showOriginals, setShowOriginals] = useState(false);

  const examData = SYLLABUS_EXAMS[selectedExam];
  const includedRows = examData.sections.flatMap((s) => s.rows.filter((r) => r.included));
  const checkedCount = includedRows.filter((r) =>
    progress.checkedSyllabusIds.includes(r.id)
  ).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 animate-soft-fade">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#5B3FD9]">
            מבוסס על הדפים שהעלית · מועדי תשפ״ז 2027
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E1B4B]">
            מיקוד ספרות כללי תשפ״ז
          </h1>
          <p className="text-sm text-[#64748B] max-w-2xl">
            סמנו נושאים שלמדתם למעקב אישי. יש לאמת את רשימת היצירות שנבחרו בכיתתכם מול המורה לספרות.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowOriginals(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E6E0D6] hover:bg-[#F1EDF8] text-sm font-medium text-[#1E1B4B] transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap"
        >
          <Eye className="w-4 h-4 text-[#5B3FD9]" />
          <span>צפה בדפי המיקוד המקוריים</span>
        </button>
      </div>

      {/* Exam Switcher + Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E6E0D6] rounded-2xl p-3">
        <div className="flex items-center gap-1 p-1 bg-[#FAF7F2] rounded-xl">
          {(['8281', '8282'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setSelectedExam(code)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap font-mono tabular-nums ${
                selectedExam === code
                  ? 'bg-[#5B3FD9] text-white'
                  : 'text-[#475569] hover:text-[#1E1B4B]'
              }`}
            >
              שאלון {code}
            </button>
          ))}
        </div>

        <div className="px-2 text-sm text-[#475569] tabular-nums">
          סומנו <strong className="text-[#1E1B4B]">{checkedCount}</strong> מתוך{' '}
          <strong className="text-[#1E1B4B]">{includedRows.length}</strong> סעיפים כלולים
        </div>
      </div>

      {/* Structure Callout */}
      <div className="rounded-2xl bg-[#EEF4FB] border border-[#BFDBFE] p-5 space-y-1.5">
        <div className="text-sm font-bold text-[#1E1B4B]">
          {examData.title} · {examData.termLabel}
        </div>
        <p className="text-sm text-[#334155] leading-relaxed">{examData.structureNote}</p>
      </div>

      {/* Sections */}
      <div className="space-y-6">
        {examData.sections.map((section) => (
          <section
            key={section.id}
            className="bg-white border border-[#E6E0D6] rounded-3xl overflow-hidden"
          >
            <div className="px-5 sm:px-6 py-4 border-b border-[#E6E0D6] bg-[#FAF7F2]/60 space-y-1">
              <h2 className="text-lg font-bold text-[#1E1B4B]">{section.title}</h2>
              {section.subtitle && (
                <p className="text-xs sm:text-sm text-[#475569]">{section.subtitle}</p>
              )}
              {section.callout && (
                <p className="text-xs font-semibold text-[#5B3FD9]">{section.callout}</p>
              )}
            </div>

            <div className="divide-y divide-[#EFEAE2]">
              {section.rows.map((row) => {
                const isChecked = progress.checkedSyllabusIds.includes(row.id);
                const linkedWorks = (row.linkedWorkIds ?? [])
                  .map((id) => works.find((w) => w.id === id))
                  .filter((w): w is Work => Boolean(w));

                return (
                  <div
                    key={row.id}
                    className={`px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                      !row.included ? 'bg-[#FAF7F2]/70 opacity-75' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1">
                      {row.included ? (
                        <button
                          type="button"
                          onClick={() => onToggleSyllabusCheck(row.id)}
                          aria-label={isChecked ? 'בטל סימון כנלמד' : 'סמן כנלמד'}
                          className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            isChecked
                              ? 'bg-[#047857] border-[#047857] text-white'
                              : 'bg-white border-[#CBD5E1] hover:border-[#5B3FD9]'
                          }`}
                        >
                          {isChecked && <Check className="w-4 h-4" />}
                        </button>
                      ) : (
                        <XCircle className="w-5 h-5 text-[#94A3B8] mt-0.5 shrink-0" />
                      )}

                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          {row.included ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              כלול במיקוד
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-[#64748B]">
                              לא כלול (✗)
                            </span>
                          )}
                          {row.mandatory && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309]">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              שאלה מובטחת בחורף ובקיץ
                            </span>
                          )}
                        </div>

                        <p
                          className={`text-sm sm:text-base leading-relaxed ${
                            !row.included
                              ? 'line-through text-[#64748B]'
                              : isChecked
                              ? 'text-[#475569]'
                              : 'text-[#1E1B4B] font-medium'
                          }`}
                        >
                          {row.text}
                        </p>

                        {row.note && (
                          <p className="text-xs text-[#64748B] leading-relaxed">{row.note}</p>
                        )}
                      </div>
                    </div>

                    {linkedWorks.length > 0 && (
                      <div className="flex flex-wrap gap-2 sm:justify-end shrink-0">
                        {linkedWorks.map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => onNavigate({ name: 'work', id: w.id })}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F1EDF8] hover:bg-[#5B3FD9] hover:text-white text-[#5B3FD9] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <span>לסיכום: {w.title}</span>
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Original Syllabus Modal */}
      {showOriginals && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowOriginals(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#E6E0D6] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#1E1B4B]">
                דפי המיקוד המקוריים שהעלית (תשפ״ז 2027)
              </h3>
              <button
                type="button"
                onClick={() => setShowOriginals(false)}
                aria-label="סגור"
                className="w-9 h-9 rounded-xl border border-[#E6E0D6] flex items-center justify-center hover:bg-[#FAF7F2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-6">
              {SHEET_IMAGES.map((img) => (
                <figure key={img.src} className="space-y-2">
                  <figcaption className="text-sm font-semibold text-[#475569]">
                    {img.label}
                  </figcaption>
                  <img
                    src={img.src}
                    alt={img.label}
                    className="w-full rounded-2xl border border-[#E6E0D6]"
                  />
                </figure>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
