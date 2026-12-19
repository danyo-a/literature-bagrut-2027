import { useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Feather,
  FileQuestion,
  Layers,
  Library,
  Search,
  Sparkles,
  Theater,
  TrendingUp,
} from 'lucide-react';
import { LITERARY_DEVICES } from '../data/devicesAndQuizzes';
import { WorkCard } from './WorkCard';
import type { AppView, UserProgress, Work } from '../types/literature';

interface HomeViewProps {
  works: Work[];
  pastExamsCount: number;
  progress: UserProgress;
  onNavigate: (view: AppView) => void;
  onToggleFavorite: (id: string) => void;
  onOpenSearch: () => void;
  onOpenTutor: (prompt?: string) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_literature_study_1797693762300.jpg';

export function HomeView({
  works,
  pastExamsCount,
  progress,
  onNavigate,
  onToggleFavorite,
  onOpenSearch,
  onOpenTutor,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const learnedCount = progress.learnedWorkIds.filter((id) =>
    works.some((w) => w.id === id)
  ).length;
  const totalWorks = works.length;
  const percent = totalWorks > 0 ? Math.round((learnedCount / totalWorks) * 100) : 0;

  const avgScore = useMemo(() => {
    if (progress.examHistory.length === 0) return null;
    const sum = progress.examHistory.reduce((acc, h) => acc + h.score, 0);
    return Math.round(sum / progress.examHistory.length);
  }, [progress.examHistory]);

  const continueWork = useMemo(() => {
    if (progress.lastVisitedWorkId) {
      const found = works.find((w) => w.id === progress.lastVisitedWorkId);
      if (found) return found;
    }
    return works.find((w) => w.isMandatoryFocus) || works[0];
  }, [works, progress.lastVisitedWorkId]);

  // Showcase 1 featured work from each category + mandatory highlights
  const featuredWorks = useMemo(() => {
    const picks = ['one-christmas', '1984', 'hachnisini', 'antigone', 'tikkun-hareichot', 'mikveh'];
    const found = picks
      .map((id) => works.find((w) => w.id === id))
      .filter((w): w is Work => Boolean(w));
    return found.length >= 4 ? found : works.slice(0, 6);
  }, [works]);

  const categories = [
    {
      id: 'short-story',
      title: 'סיפורים קצרים',
      desc: 'עגנון, סיפורים עבריים ו״חג מולד אחד״',
      count: works.filter((w) => w.category === 'short-story').length,
      icon: BookOpen,
      tileBg: 'bg-[#2563EB] text-white',
      softBg: 'bg-[#ECF4FF] border-[#BFDBFE]/80 hover:border-[#2563EB]',
      action: () => onNavigate({ name: 'works', category: 'short-story', filter: 'all' }),
    },
    {
      id: 'poetry',
      title: 'שירה',
      desc: '8281 (קובץ ב׳ + ז׳) ו-8282 (בין שבר לאיחוי)',
      count: works.filter((w) => w.category === 'poetry').length,
      icon: Feather,
      tileBg: 'bg-[#5B3FD9] text-white',
      softBg: 'bg-[#F2EEFD] border-[#DDD6FE] hover:border-[#5B3FD9]',
      action: () => onNavigate({ name: 'works', category: 'poetry', filter: 'all' }),
    },
    {
      id: 'novel',
      title: 'רומנים ונובלות',
      desc: '1984 (חובה) וספרי קריאה לשאלון 8282',
      count: works.filter((w) => w.category === 'novel').length,
      icon: Library,
      tileBg: 'bg-[#7E22CE] text-white',
      softBg: 'bg-[#F7EFFE] border-[#E9D5FF] hover:border-[#7E22CE]',
      action: () => onNavigate({ name: 'works', category: 'novel', filter: 'all' }),
    },
    {
      id: 'drama',
      title: 'דרמה',
      desc: 'אנטיגונה, מקווה, שבעה ועוד',
      count: works.filter((w) => w.category === 'drama').length,
      icon: Theater,
      tileBg: 'bg-[#0F766E] text-white',
      softBg: 'bg-[#EAF8F6] border-[#99F6E4]/80 hover:border-[#0F766E]',
      action: () => onNavigate({ name: 'works', category: 'drama', filter: 'all' }),
    },
    {
      id: 'devices',
      title: 'אמצעים ספרותיים',
      desc: 'כרטיסיות זיכרון ומילון מרוכז',
      count: LITERARY_DEVICES.length,
      icon: Sparkles,
      tileBg: 'bg-[#B45309] text-white',
      softBg: 'bg-[#FFFBEB] border-[#FDE68A] hover:border-[#B45309]',
      action: () => onNavigate({ name: 'devices' }),
    },
    {
      id: 'past-exams',
      title: 'בגרויות משנים קודמות',
      desc: 'שאלונים אמיתיים, הצעות פתרון והתאמה לתשפ״ז',
      count: pastExamsCount,
      icon: Archive,
      tileBg: 'bg-[#0F766E] text-white',
      softBg: 'bg-[#EAF8F6] border-[#99F6E4]/80 hover:border-[#0F766E]',
      action: () => onNavigate({ name: 'past-exams' }),
    },
    {
      id: 'questions',
      title: 'שאלות בגרות',
      desc: 'מבנה 8281 / 8282 וחשיפה הדרגתית',
      count: works.reduce((acc, w) => acc + w.sampleQuestions.length, 0),
      icon: FileQuestion,
      tileBg: 'bg-[#1E1B4B] text-white',
      softBg: 'bg-[#F1F5F9] border-[#CBD5E1] hover:border-[#1E1B4B]',
      action: () => onNavigate({ name: 'questions' }),
    },
    {
      id: 'quiz',
      title: 'מבחני תרגול',
      desc: 'תרגול מיידי ומבחן מסכם עם ציון',
      count: 18,
      icon: ClipboardCheck,
      tileBg: 'bg-[#047857] text-white',
      softBg: 'bg-[#ECFDF5] border-[#A7F3D0] hover:border-[#047857]',
      action: () => onNavigate({ name: 'quiz' }),
    },
    {
      id: 'studio',
      title: 'סדנת שכבות',
      desc: 'תרשימי SVG אינטראקטיביים לעריכה',
      count: 4,
      icon: Layers,
      tileBg: 'bg-[#4338CA] text-white',
      softBg: 'bg-[#EEF2FF] border-[#C7D2FE] hover:border-[#4338CA]',
      action: () => onNavigate({ name: 'studio' }),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10 animate-soft-fade">
      {/* Modern Hero Banner */}
      <section className="rounded-3xl bg-white border border-[#E6E0D6] overflow-hidden">
        <div className="grid xl:grid-cols-12 items-stretch">
          <div className="xl:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-5">
            <div className="text-xs sm:text-sm font-semibold text-[#5B3FD9] flex flex-wrap items-center gap-2">
              <span>מערכת לימוד לבגרות</span>
              <span aria-hidden="true">·</span>
              <span>מיקוד תשפ״ז 2027</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">8281 · 8282</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-[1.12] tracking-tight text-[#1E1B4B]">
              לומדים ספרות לבגרות
            </h1>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
              הכל במקום אחד: סיכומים צבעוניים וברורים לכל היצירות, כרטיסיות זיכרון, מבחני תרגול עם ציון ומורה פרטי שמבוסס על הטקסט — מותאם במדויק לדפי המיקוד שהעלית.
            </p>

            {/* Quick Search Button Bar */}
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-full max-w-lg h-12 px-4 rounded-2xl bg-[#FAF7F2] border border-[#E6E0D6] hover:border-[#5B3FD9] text-sm text-[#64748B] flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Search className="w-4.5 h-4.5 text-[#5B3FD9] shrink-0" />
                <span>חיפוש מהיר ביצירות, מחברים ומושגים...</span>
              </span>
              <span className="text-xs font-semibold text-[#5B3FD9] shrink-0">חפש</span>
            </button>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {continueWork && (
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'work', id: continueWork.id })}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-l from-[#2563EB] to-[#5B3FD9] hover:opacity-95 text-white font-semibold text-sm transition-opacity cursor-pointer whitespace-nowrap"
                >
                  <span>המשך ללמוד: {continueWork.title}</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate({ name: 'past-exams' })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EAF8F6] hover:bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Archive className="w-4 h-4" />
                <span>בגרויות משנים קודמות</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'focus', exam: '8281' })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FAF7F2] hover:bg-[#F2EEFD] text-[#1E1B4B] border border-[#E6E0D6] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>מיקוד תשפ״ז המלא</span>
              </button>
            </div>
          </div>

          <div className="xl:col-span-5 min-h-[220px] xl:min-h-full relative border-t xl:border-t-0 xl:border-r border-[#E6E0D6]">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE}
                alt="ספרים פתוחים, עט נובע וכוס תה על שולחן לימודים בהיר"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#F2EEFD] via-[#FAF7F2] to-[#ECF4FF] text-center">
                <BookOpen className="w-12 h-12 text-[#5B3FD9] mb-2" />
                <p className="font-serif text-xl font-bold text-[#1E1B4B]">ספרות כללי · תשפ״ז</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4-KPI Personal Progress Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E6E0D6] rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">התקדמות כללית</span>
            <span className="w-8 h-8 rounded-xl bg-[#F2EEFD] text-[#5B3FD9] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-bold text-[#1E1B4B] tabular-nums">
            {percent}%
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#EFEAFD] overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-[#2563EB] to-[#5B3FD9] rounded-full transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-[#E6E0D6] rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">יצירות שנלמדו</span>
            <span className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#047857] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-bold text-[#1E1B4B] tabular-nums">
            {learnedCount}/{totalWorks}
          </div>
          <div className="text-xs text-[#64748B]">סמנו כל יצירה שסיימתם</div>
        </div>

        <div className="bg-white border border-[#E6E0D6] rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">מושגים בכרטיסיות</span>
            <span className="w-8 h-8 rounded-xl bg-[#ECF4FF] text-[#2563EB] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-bold text-[#1E1B4B] tabular-nums">
            {progress.masteredDeviceIds.length}/{LITERARY_DEVICES.length}
          </div>
          <div className="text-xs text-[#64748B]">אמצעים ספרותיים שנרכשו</div>
        </div>

        <div className="bg-white border border-[#E6E0D6] rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#64748B]">ממוצע מבחנים</span>
            <span className="w-8 h-8 rounded-xl bg-[#FFFBEB] text-[#B45309] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="font-mono text-2xl sm:text-3xl font-bold text-[#1E1B4B] tabular-nums">
            {avgScore !== null ? avgScore : '—'}
          </div>
          <div className="text-xs text-[#64748B] tabular-nums">
            {progress.examHistory.length > 0
              ? `${progress.examHistory.length} מבחנים בוצעו`
              : 'עדיין לא נערך מבחן'}
          </div>
        </div>
      </section>

      {/* Colorful Categories Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
              קטגוריות לימוד
            </h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              כל פרקי הבחינה, הכרטיסיות, השאלונים והכלים במקום אחד.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={cat.action}
                className={`group text-right border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${cat.softBg}`}
              >
                <div className="space-y-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.tileBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#1E1B4B]">{cat.title}</h3>
                    <p className="text-xs text-[#475569] leading-relaxed">{cat.desc}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#1E1B4B]">
                  <span className="tabular-nums opacity-75">{cat.count} פריטים</span>
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Colorful Work Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
              יצירות מרכזיות להתחיל בהן
            </h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              כולל שתי יצירות החובה של שאלון 8281 ונבחרת יצירות משאלון 8282.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'works', category: 'all', filter: 'all' })}
            className="text-sm font-semibold text-[#5B3FD9] hover:underline cursor-pointer whitespace-nowrap"
          >
            לכל היצירות ({works.length}) ←
          </button>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {featuredWorks.map((work) => (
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
      </section>

      {/* AI Tutor Callout */}
      <section className="rounded-3xl bg-gradient-to-l from-[#1E1B4B] via-[#2D2568] to-[#3B2E8F] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold">
            צריכים הסבר פשוט או משוב על תשובה?
          </h2>
          <p className="text-sm sm:text-base text-[#E2E8F0] leading-relaxed">
            ״המורה לספרות״ מלווה אתכם צעד-אחר-צעד: נותן רמזים לפני הפתרון, בודק תשובות לפי ראיות מהטקסט ומתריע כשחסר מידע — בלי להמציא ציטוטים.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onOpenTutor('תן לי שאלה פתוחה לתרגול על "חג מולד אחד" או "1984" לפי מיקוד תשפ״ז.')
          }
          className="px-5 py-3 rounded-xl bg-white text-[#1E1B4B] hover:bg-[#F2EEFD] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          תרגל שאלה פתוחה
        </button>
      </section>
    </div>
  );
}
