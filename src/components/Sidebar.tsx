import { useState } from 'react';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Feather,
  FileQuestion,
  Heart,
  Home,
  Layers,
  Library,
  ListChecks,
  Menu,
  MessageSquareText,
  Search,
  Sparkles,
  Theater,
  X,
} from 'lucide-react';
import type { AppView, UserProgress, Work } from '../types/literature';

interface SidebarProps {
  currentView: AppView;
  works: Work[];
  pastExamsCount: number;
  progress: UserProgress;
  onNavigate: (view: AppView) => void;
  onOpenSearch: () => void;
  onOpenTutor: () => void;
}

interface SidebarContentProps extends SidebarProps {
  onCloseMobile?: () => void;
}

function SidebarContent({
  currentView,
  works,
  pastExamsCount,
  progress,
  onNavigate,
  onOpenSearch,
  onOpenTutor,
  onCloseMobile,
}: SidebarContentProps) {
  const learnedCount = progress.learnedWorkIds.filter((id) =>
    works.some((w) => w.id === id)
  ).length;
  const totalWorks = works.length;
  const percent = totalWorks > 0 ? Math.round((learnedCount / totalWorks) * 100) : 0;

  const go = (view: AppView) => {
    onNavigate(view);
    onCloseMobile?.();
  };

  const countByCat = (cat: 'poetry' | 'short-story' | 'drama' | 'novel') =>
    works.filter((w) => w.category === cat).length;

  const isCatActive = (cat: string) =>
    currentView.name === 'works' && (currentView.category || 'all') === cat && (currentView.filter || 'all') === 'all';

  const navBtnClass = (active: boolean) =>
    `w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap ${
      active
        ? 'bg-[#5B3FD9] text-white font-semibold'
        : 'text-[#334155] hover:bg-[#F2EEFD] hover:text-[#1E1B4B] font-medium'
    }`;

  return (
    <div className="flex flex-col h-full bg-white text-[#1E1B4B]">
      {/* Brand Header */}
      <div className="px-5 pt-5 pb-4 flex items-center justify-between gap-2 border-b border-[#EFEAE2]">
        <button
          type="button"
          onClick={() => go({ name: 'home' })}
          className="flex items-center gap-2.5 text-right cursor-pointer min-w-0"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5B3FD9] to-[#2563EB] text-white flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-serif text-xl font-bold leading-tight text-[#1E1B4B] truncate">
              ספרות בקליק
            </span>
            <span className="block text-[11px] font-medium text-[#64748B] truncate">
              תשפ״ז 2027 · 8281 / 8282
            </span>
          </span>
        </button>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="סגור תפריט"
            className="w-9 h-9 rounded-xl border border-[#E6E0D6] flex items-center justify-center hover:bg-[#FAF7F2] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick Search Trigger */}
      <div className="px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={() => {
            onCloseMobile?.();
            onOpenSearch();
          }}
          className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] hover:border-[#5B3FD9]/60 text-xs text-[#64748B] flex items-center justify-between gap-2 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 truncate">
            <Search className="w-4 h-4 text-[#5B3FD9] shrink-0" />
            <span>חיפוש מהיר ביצירות...</span>
          </span>
          <kbd className="hidden xl:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#E6E0D6] text-[#64748B]">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Progress Widget */}
      <div className="px-4 py-2">
        <div className="rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#1E1B4B]">מד התקדמות</span>
            <span className="font-mono font-bold text-[#5B3FD9] tabular-nums">{percent}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#E8E2F8] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#2563EB] to-[#5B3FD9] transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="text-[11px] text-[#64748B] tabular-nums">
            {learnedCount} מתוך {totalWorks} יצירות נלמדו
          </div>
        </div>
      </div>

      {/* Scrollable Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        <div className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-[#94A3B8]">ראשי</div>
          <button
            type="button"
            onClick={() => go({ name: 'home' })}
            className={navBtnClass(currentView.name === 'home')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Home className="w-4 h-4 shrink-0" />
              <span>דף הבית</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'focus', exam: '8281' })}
            className={navBtnClass(currentView.name === 'focus')}
          >
            <span className="inline-flex items-center gap-2.5">
              <ListChecks className="w-4 h-4 shrink-0" />
              <span>מיקוד תשפ״ז</span>
            </span>
            <span
              className={`text-[11px] font-mono tabular-nums ${
                currentView.name === 'focus' ? 'text-white/80' : 'text-[#94A3B8]'
              }`}
            >
              8281/2
            </span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-[#94A3B8]">יצירות ופרקים</div>
          <button
            type="button"
            onClick={() => go({ name: 'works', category: 'all', filter: 'all' })}
            className={navBtnClass(isCatActive('all'))}
          >
            <span className="inline-flex items-center gap-2.5">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>כל היצירות</span>
            </span>
            <span
              className={`text-[11px] font-mono tabular-nums ${
                isCatActive('all') ? 'text-white/80' : 'text-[#94A3B8]'
              }`}
            >
              {totalWorks}
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'works', category: 'poetry', filter: 'all' })}
            className={navBtnClass(isCatActive('poetry'))}
          >
            <span className="inline-flex items-center gap-2.5">
              <Feather className={`w-4 h-4 shrink-0 ${isCatActive('poetry') ? 'text-white' : 'text-[#5B3FD9]'}`} />
              <span>שירה</span>
            </span>
            <span className={`text-[11px] font-mono tabular-nums ${isCatActive('poetry') ? 'text-white/80' : 'text-[#94A3B8]'}`}>
              {countByCat('poetry')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'works', category: 'short-story', filter: 'all' })}
            className={navBtnClass(isCatActive('short-story'))}
          >
            <span className="inline-flex items-center gap-2.5">
              <BookOpen className={`w-4 h-4 shrink-0 ${isCatActive('short-story') ? 'text-white' : 'text-[#2563EB]'}`} />
              <span>סיפורים קצרים</span>
            </span>
            <span className={`text-[11px] font-mono tabular-nums ${isCatActive('short-story') ? 'text-white/80' : 'text-[#94A3B8]'}`}>
              {countByCat('short-story')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'works', category: 'drama', filter: 'all' })}
            className={navBtnClass(isCatActive('drama'))}
          >
            <span className="inline-flex items-center gap-2.5">
              <Theater className={`w-4 h-4 shrink-0 ${isCatActive('drama') ? 'text-white' : 'text-[#0F766E]'}`} />
              <span>דרמה</span>
            </span>
            <span className={`text-[11px] font-mono tabular-nums ${isCatActive('drama') ? 'text-white/80' : 'text-[#94A3B8]'}`}>
              {countByCat('drama')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'works', category: 'novel', filter: 'all' })}
            className={navBtnClass(isCatActive('novel'))}
          >
            <span className="inline-flex items-center gap-2.5">
              <Library className={`w-4 h-4 shrink-0 ${isCatActive('novel') ? 'text-white' : 'text-[#7E22CE]'}`} />
              <span>רומנים ונובלות</span>
            </span>
            <span className={`text-[11px] font-mono tabular-nums ${isCatActive('novel') ? 'text-white/80' : 'text-[#94A3B8]'}`}>
              {countByCat('novel')}
            </span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-[#94A3B8]">תרגול וכלים</div>
          <button
            type="button"
            onClick={() => go({ name: 'devices' })}
            className={navBtnClass(currentView.name === 'devices')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>אמצעים ספרותיים</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'past-exams' })}
            className={navBtnClass(
              currentView.name === 'past-exams' || currentView.name === 'exam-solver'
            )}
          >
            <span className="inline-flex items-center gap-2.5">
              <Archive className="w-4 h-4 shrink-0" />
              <span>בגרויות משנים קודמות</span>
            </span>
            <span
              className={`text-[11px] font-mono tabular-nums ${
                currentView.name === 'past-exams' || currentView.name === 'exam-solver'
                  ? 'text-white/80'
                  : 'text-[#94A3B8]'
              }`}
            >
              {pastExamsCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'questions' })}
            className={navBtnClass(currentView.name === 'questions')}
          >
            <span className="inline-flex items-center gap-2.5">
              <FileQuestion className="w-4 h-4 shrink-0" />
              <span>שאלות בגרות</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'quiz' })}
            className={navBtnClass(currentView.name === 'quiz')}
          >
            <span className="inline-flex items-center gap-2.5">
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>מבחני תרגול</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'studio' })}
            className={navBtnClass(currentView.name === 'studio')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Layers className="w-4 h-4 shrink-0" />
              <span>סדנת שכבות</span>
            </span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-[#94A3B8]">אישי</div>
          <button
            type="button"
            onClick={() => go({ name: 'works', category: 'all', filter: 'favorites' })}
            className={navBtnClass(currentView.name === 'works' && currentView.filter === 'favorites')}
          >
            <span className="inline-flex items-center gap-2.5">
              <Heart className="w-4 h-4 shrink-0" />
              <span>מועדפות</span>
            </span>
            <span className="text-[11px] font-mono tabular-nums opacity-75">
              {progress.favoriteWorkIds.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ name: 'works', category: 'all', filter: 'learned' })}
            className={navBtnClass(currentView.name === 'works' && currentView.filter === 'learned')}
          >
            <span className="inline-flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>סומנו כנלמדו</span>
            </span>
            <span className="text-[11px] font-mono tabular-nums opacity-75">
              {learnedCount}
            </span>
          </button>
        </div>
      </nav>

      {/* Bottom AI Tutor CTA */}
      <div className="p-4 border-t border-[#EFEAE2] bg-[#FAF7F2]/60">
        <button
          type="button"
          onClick={() => {
            onCloseMobile?.();
            onOpenTutor();
          }}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-l from-[#2563EB] to-[#5B3FD9] hover:opacity-95 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <MessageSquareText className="w-4 h-4 shrink-0" />
          <span>המורה לספרות</span>
        </button>
      </div>
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop Sticky Right Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 sticky top-0 h-screen border-l border-[#E6E0D6] z-30">
        <SidebarContent {...props} />
      </aside>

      {/* Mobile & Tablet Compact Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 h-14 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E6E0D6] px-3 sm:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="פתח תפריט צד"
            className="w-10 h-10 rounded-xl bg-white border border-[#E6E0D6] flex items-center justify-center text-[#1E1B4B] hover:bg-[#F2EEFD] cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => props.onNavigate({ name: 'home' })}
            className="font-serif text-lg sm:text-xl font-bold text-[#1E1B4B] truncate cursor-pointer whitespace-nowrap"
          >
            ספרות בקליק
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={props.onOpenSearch}
            aria-label="חיפוש מהיר"
            className="w-10 h-10 rounded-xl bg-white border border-[#E6E0D6] flex items-center justify-center text-[#5B3FD9] cursor-pointer"
          >
            <Search className="w-4.5 h-4.5" />
          </button>
          <button
            type="button"
            onClick={props.onOpenTutor}
            aria-label="המורה לספרות"
            className="h-10 px-3 rounded-xl bg-[#5B3FD9] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <MessageSquareText className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">המורה לספרות</span>
          </button>
        </div>
      </header>

      {/* Mobile Slide-In Right Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex justify-start"
          onClick={() => setMobileOpen(false)}
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" />
          <aside
            className="relative z-10 w-[290px] max-w-[85vw] h-full shadow-2xl border-l border-[#E6E0D6]"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent {...props} onCloseMobile={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
