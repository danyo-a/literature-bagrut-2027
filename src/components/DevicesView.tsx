import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { LITERARY_DEVICES } from '../data/devicesAndQuizzes';
import type { LiteraryDeviceTerm, UserProgress } from '../types/literature';

interface DevicesViewProps {
  progress: UserProgress;
  onToggleMastered: (id: string) => void;
}

type GroupFilter = 'הכל' | LiteraryDeviceTerm['group'];

export function DevicesView({ progress, onToggleMastered }: DevicesViewProps) {
  const [group, setGroup] = useState<GroupFilter>('הכל');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const filteredDevices = useMemo(() => {
    const base =
      group === 'הכל'
        ? [...LITERARY_DEVICES]
        : LITERARY_DEVICES.filter((d) => d.group === group);
    if (shuffleSeed === 0) return base;
    return [...base].sort((a, b) => {
      const ha = (a.id.charCodeAt(0) * 31 + shuffleSeed * 17) % 97;
      const hb = (b.id.charCodeAt(0) * 31 + shuffleSeed * 17) % 97;
      return ha - hb;
    });
  }, [group, shuffleSeed]);

  const safeIndex = filteredDevices.length > 0 ? index % filteredDevices.length : 0;
  const activeCard = filteredDevices[safeIndex];
  const isMastered = activeCard ? progress.masteredDeviceIds.includes(activeCard.id) : false;

  const groups: GroupFilter[] = [
    'הכל',
    'ציור לשון',
    'מצלול וחזרה',
    'מבנה ושיר',
    'עלילה ודמויות',
  ];

  const handleNext = () => {
    setFlipped(false);
    setIndex((prev) => (prev + 1) % Math.max(1, filteredDevices.length));
  };

  const handlePrev = () => {
    setFlipped(false);
    setIndex((prev) => (prev - 1 + filteredDevices.length) % Math.max(1, filteredDevices.length));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10 animate-soft-fade">
      <div className="space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E1B4B]">
          אמצעים ספרותיים וכרטיסיות זיכרון
        </h1>
        <p className="text-sm sm:text-base text-[#64748B]">
          לחצו על הכרטיסייה כדי להפוך אותה. שלטתם במושג? סמנו כ״שולט/ת״ — נלמדו{' '}
          <strong className="text-[#1E1B4B] tabular-nums">
            {progress.masteredDeviceIds.length}
          </strong>{' '}
          מתוך <span className="tabular-nums">{LITERARY_DEVICES.length}</span> מושגים.
        </p>
      </div>

      {/* Group Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E6E0D6] rounded-xl">
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGroup(g);
                setIndex(0);
                setFlipped(false);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                group === g
                  ? 'bg-[#5B3FD9] text-white font-semibold'
                  : 'text-[#475569] hover:text-[#1E1B4B]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setShuffleSeed((s) => s + 1);
            setIndex(0);
            setFlipped(false);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E6E0D6] hover:bg-[#F1EDF8] text-xs font-semibold text-[#1E1B4B] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Shuffle className="w-4 h-4 text-[#5B3FD9]" />
          <span>ערבב כרטיסיות</span>
        </button>
      </div>

      {/* 3D Interactive Flashcard */}
      {activeCard && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>{activeCard.group}</span>
            <span className="font-mono tabular-nums">
              {safeIndex + 1} / {filteredDevices.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full h-72 sm:h-80 perspective-1000 cursor-pointer text-right block focus:outline-none"
            aria-label="הפוך כרטיסייה"
          >
            <div
              className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden rounded-3xl bg-white border border-[#E6E0D6] p-8 flex flex-col items-center justify-center text-center gap-4">
                <div className="text-xs font-semibold text-[#5B3FD9]">{activeCard.group}</div>
                <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#1E1B4B]">
                  {activeCard.term}
                </h2>
                <p className="text-xs sm:text-sm text-[#94A3B8]">
                  לחצו כדי לגלות הגדרה, דוגמה וטיפ לבגרות
                </p>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-[#1E1B4B] text-white p-7 sm:p-8 flex flex-col justify-between text-right">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#C4B5FD]">{activeCard.term}</div>
                  <p className="text-base sm:text-lg font-medium leading-relaxed">
                    {activeCard.definition}
                  </p>
                  <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                    <strong className="text-white">דוגמה: </strong>
                    {activeCard.example}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/15 text-xs text-[#E2E8F0]">
                  <strong className="text-[#93C5FD]">טיפ לבגרות: </strong>
                  {activeCard.bagrutTip}
                </div>
              </div>
            </div>
          </button>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#E6E0D6] hover:bg-[#FAF7F2] text-sm font-medium text-[#1E1B4B] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>הקודם</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#5B3FD9] hover:bg-[#4C32BC] text-white text-sm font-semibold cursor-pointer"
              >
                <span>הבא</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E0D6] text-xs font-semibold text-[#475569] hover:text-[#1E1B4B] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>הפוך</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleMastered(activeCard.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  isMastered
                    ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                    : 'bg-white border border-[#E6E0D6] text-[#1E1B4B] hover:border-[#047857]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isMastered ? 'שולט/ת במושג' : 'סמן כנלמד'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Glossary Reference */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#1E1B4B]">מילון מרוכז לחזרה מהירה</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {filteredDevices.map((d) => {
            const mastered = progress.masteredDeviceIds.includes(d.id);
            return (
              <article
                key={d.id}
                className="bg-white border border-[#E6E0D6] rounded-2xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-[#1E1B4B]">{d.term}</h3>
                  <span
                    className={`text-xs font-semibold ${
                      mastered ? 'text-[#047857]' : 'text-[#64748B]'
                    }`}
                  >
                    {mastered ? '✓ שולט/ת' : d.group}
                  </span>
                </div>
                <p className="text-sm text-[#334155] leading-relaxed">{d.definition}</p>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  <strong className="text-[#1E1B4B]">דוגמה: </strong>
                  {d.example}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
