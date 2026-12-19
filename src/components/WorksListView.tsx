import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { WorkCard } from './WorkCard';
import type { AppView, UserProgress, Work, WorkCategory } from '../types/literature';
import { CATEGORY_THEMES } from '../utils/theme';

interface WorksListViewProps {
  works: Work[];
  progress: UserProgress;
  initialCategory?: WorkCategory | 'all';
  initialFilter?: 'all' | 'favorites' | 'learned' | '8281' | '8282';
  onNavigate: (view: AppView) => void;
  onToggleFavorite: (id: string) => void;
  onOpenAddModal: () => void;
}

export function WorksListView({
  works,
  progress,
  initialCategory = 'all',
  initialFilter = 'all',
  onNavigate,
  onToggleFavorite,
  onOpenAddModal,
}: WorksListViewProps) {
  const [category, setCategory] = useState<WorkCategory | 'all'>(initialCategory);
  const [examFilter, setExamFilter] = useState<'all' | 'favorites' | 'learned' | '8281' | '8282'>(
    initialFilter
  );
  const [search, setSearch] = useState('');

  const filteredWorks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return works.filter((w) => {
      if (category !== 'all' && w.category !== category) return false;
      if (examFilter === 'favorites' && !progress.favoriteWorkIds.includes(w.id)) return false;
      if (examFilter === 'learned' && !progress.learnedWorkIds.includes(w.id)) return false;
      if (examFilter === '8281' && w.exam !== '8281' && w.exam !== 'both') return false;
      if (examFilter === '8282' && w.exam !== '8282' && w.exam !== 'both') return false;
      if (
        q &&
        !w.title.toLowerCase().includes(q) &&
        !w.author.toLowerCase().includes(q) &&
        !w.sectionLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [works, category, examFilter, search, progress]);

  const categoryTabs: { id: WorkCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'הכל' },
    { id: 'poetry', label: 'שירה' },
    { id: 'short-story', label: 'סיפורים קצרים' },
    { id: 'drama', label: 'דרמה' },
    { id: 'novel', label: 'רומנים ונובלות' },
  ];

  const subFilters: { id: typeof examFilter; label: string }[] = [
    { id: 'all', label: 'כל השאלונים' },
    { id: '8281', label: 'שאלון 8281' },
    { id: '8282', label: 'שאלון 8282' },
    { id: 'favorites', label: 'מועדפות' },
    { id: 'learned', label: 'נלמדו' },
  ];

  const activeHeading =
    examFilter === 'favorites'
      ? 'היצירות המועדפות שלי'
      : examFilter === 'learned'
      ? 'יצירות שסומנו כנלמדו'
      : category !== 'all'
      ? CATEGORY_THEMES[category].label
      : 'ספריית היצירות';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-soft-fade">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E1B4B]">
            {activeHeading}
          </h1>
          <p className="text-sm text-[#64748B]">
            מציג <span className="tabular-nums font-semibold text-[#1E1B4B]">{filteredWorks.length}</span>{' '}
            יצירות מתוך <span className="tabular-nums">{works.length}</span>. ניתן לערוך כל יצירה או להוסיף יצירות חדשות מהכיתה.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B3FD9] hover:bg-[#4C32BC] text-white text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>הוסף יצירה</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E6E0D6] rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#5B3FD9] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="סננו לפי שם יצירה, מחבר/ת או פרק..."
            className="w-full h-11 pr-11 pl-4 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] text-sm text-[#1E1B4B] focus:outline-none focus:border-[#5B3FD9]"
          />
        </div>

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF7F2] rounded-xl">
            {categoryTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  category === tab.id
                    ? 'bg-white text-[#5B3FD9] shadow-xs font-semibold'
                    : 'text-[#475569] hover:text-[#1E1B4B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {subFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setExamFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  examFilter === f.id
                    ? 'bg-[#1E1B4B] text-white'
                    : 'bg-[#FAF7F2] text-[#475569] hover:bg-[#F2EEFD] hover:text-[#1E1B4B]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Colorful Cards Grid */}
      {filteredWorks.length === 0 ? (
        <div className="bg-white border border-[#E6E0D6] rounded-3xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#1E1B4B]">לא נמצאו יצירות תואמות לסינון הנוכחי.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setExamFilter('all');
              setSearch('');
            }}
            className="text-sm font-semibold text-[#5B3FD9] hover:underline cursor-pointer"
          >
            אפס סינונים
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredWorks.map((work) => (
            <WorkCard
              key={work.id}
              work={work}
              isFavorite={progress.favoriteWorkIds.includes(work.id)}
              isLearned={progress.learnedWorkIds.includes(work.id)}
              onOpen={() => onNavigate({ name: 'work', id: work.id })}
              onToggleFavorite={() => onToggleFavorite(work.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
