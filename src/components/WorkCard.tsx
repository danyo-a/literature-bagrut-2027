import { AlertTriangle, ArrowLeft, CheckCircle2, Heart } from 'lucide-react';
import type { Work } from '../types/literature';
import { CATEGORY_THEMES, formatExamCode } from '../utils/theme';

interface WorkCardProps {
  work: Work;
  isFavorite: boolean;
  isLearned: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
}

export function WorkCard({
  work,
  isFavorite,
  isLearned,
  onOpen,
  onToggleFavorite,
}: WorkCardProps) {
  const theme = CATEGORY_THEMES[work.category];
  const Icon = theme.icon;

  const headerGradient = work.isMandatoryFocus
    ? 'from-[#B45309] via-[#D97706] to-[#92400E]'
    : theme.gradient;

  return (
    <article
      className={`group bg-white border border-[#E6E0D6] ${theme.borderHover} rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div>
        {/* Colorful Top Band */}
        <div
          className={`relative bg-gradient-to-l ${headerGradient} px-5 py-4 text-white overflow-hidden`}
        >
          {/* Subtle geometric motif */}
          <div
            aria-hidden="true"
            className="absolute -left-6 -bottom-8 w-24 h-24 rounded-full bg-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute left-8 -top-6 w-16 h-16 rounded-full bg-white/10"
          />

          <div className="relative flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={onOpen}
              className="flex items-center gap-2.5 text-right cursor-pointer min-w-0"
            >
              <span className="w-9 h-9 rounded-xl bg-white/18 backdrop-blur-xs flex items-center justify-center shrink-0">
                <Icon className="w-4.5 h-4.5" />
              </span>
              <span className="text-xs font-medium text-white/95 truncate">
                {theme.label} · <span className="font-mono">{formatExamCode(work.exam)}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              aria-label={isFavorite ? 'הסר מהמועדפות' : 'שמור במועדפות'}
              className={`p-1.5 rounded-xl transition-colors cursor-pointer shrink-0 ${
                isFavorite
                  ? 'bg-white text-[#5B3FD9]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Body */}
        <button
          type="button"
          onClick={onOpen}
          className="w-full text-right p-5 pb-3 space-y-2 cursor-pointer block"
        >
          {work.isMandatoryFocus && (
            <div className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>מיקוד חובה · שאלה מובטחת בתשפ״ז</span>
            </div>
          )}

          <h3 className="font-serif text-xl font-bold text-[#1E1B4B] group-hover:text-[#5B3FD9] transition-colors leading-snug">
            {work.title}
          </h3>
          <div className="text-sm font-medium text-[#475569]">{work.author}</div>
          <p className="text-xs sm:text-sm text-[#64748B] line-clamp-3 leading-relaxed pt-0.5">
            {work.summary}
          </p>
        </button>
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5 border-t border-[#F2ECE2] bg-[#FAF7F2]/60 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold flex items-center gap-1.5">
          {isLearned ? (
            <span className="text-[#047857] inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>נלמד</span>
            </span>
          ) : (
            <span className="text-[#94A3B8]">טרם נלמד</span>
          )}
        </span>

        <button
          type="button"
          onClick={onOpen}
          className={`inline-flex items-center gap-1 text-xs font-bold ${theme.text} hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap`}
        >
          <span>לסיכום המלא</span>
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}
