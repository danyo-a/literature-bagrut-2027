import { useState } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import type { PastExamPaper } from '../types/pastExams';

interface PdfViewerModalProps {
  exam: PastExamPaper;
  initialTab?: 'exam' | 'solution';
  onClose: () => void;
}

export function PdfViewerModal({ exam, initialTab = 'exam', onClose }: PdfViewerModalProps) {
  const hasSolution = Boolean(exam.solutionPdfUrl);
  const [activeTab, setActiveTab] = useState<'exam' | 'solution'>(
    initialTab === 'solution' && hasSolution ? 'solution' : 'exam'
  );

  const currentUrl = activeTab === 'solution' && exam.solutionPdfUrl ? exam.solutionPdfUrl : exam.pdfUrl;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#E6E0D6] shadow-2xl w-full max-w-6xl h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#EFEAE2] bg-[#FAF7F2] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#5B3FD9] text-white flex items-center justify-center shrink-0">
              <FileText className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1E1B4B] truncate">
                {exam.title}
              </h2>
              <p className="text-xs text-[#64748B] truncate">
                שאלון <span className="font-mono">{exam.examCode}</span> · {exam.season} {exam.yearHebrew} ({exam.yearGregorian})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {exam.pdfUrl && hasSolution && (
              <div className="inline-flex rounded-xl bg-white border border-[#E6E0D6] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('exam')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'exam'
                      ? 'bg-[#5B3FD9] text-white'
                      : 'text-[#475569] hover:text-[#1E1B4B]'
                  }`}
                >
                  שאלון מקורי
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('solution')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'solution'
                      ? 'bg-[#0F766E] text-white'
                      : 'text-[#475569] hover:text-[#1E1B4B]'
                  }`}
                >
                  הצעת פתרון (יואל גבע)
                </button>
              </div>
            )}

            {currentUrl && (
              <>
                <a
                  href={currentUrl}
                  download
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#5B3FD9] text-xs font-semibold text-[#1E1B4B] transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>הורדה</span>
                </a>
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E6E0D6] hover:border-[#5B3FD9] text-xs font-semibold text-[#1E1B4B] transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>פתח בטאב חדש</span>
                </a>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="סגור צפייה"
              className="w-9 h-9 rounded-xl bg-white border border-[#E6E0D6] hover:bg-[#FEE2E2] hover:text-[#991B1B] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Notice if solution tab is active */}
        {activeTab === 'solution' && !exam.isOfficialRubric && (
          <div className="px-4 sm:px-6 py-2 bg-[#FFFBEB] border-b border-[#FDE68A] text-xs text-[#92400E] font-medium">
            שימו לב: קובץ זה הוא הצעת פתרון ({exam.solutionSourceLabel || 'יואל גבע / אורן איזנברג'}) ואינו מחוון רשמי של משרד החינוך.
          </div>
        )}

        {/* Embedded PDF Viewer */}
        <div className="flex-1 bg-[#E6E0D6]/50 relative">
          {currentUrl ? (
            <iframe
              key={currentUrl}
              src={`${currentUrl}#toolbar=1&navpanes=0`}
              title={activeTab === 'solution' ? `פתרון ${exam.title}` : exam.title}
              className="w-full h-full border-0"
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
              <FileText className="w-12 h-12 text-[#94A3B8]" />
              <p className="text-base font-bold text-[#1E1B4B]">לא צורף קובץ PDF לשאלון זה</p>
              <p className="text-sm text-[#64748B] max-w-md">
                ניתן לפתור את השאלות שהוזנו ישירות באתר דרך מסך ״פתרון באתר״.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
