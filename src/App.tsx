import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_WORKS } from './data/worksData';
import {
  BUNDLED_PAST_EXAMS,
  loadCustomExams,
  saveCustomExams,
} from './data/pastExams';
import { Sidebar } from './components/Sidebar';
import { QuickSearchModal } from './components/QuickSearchModal';
import { HomeView } from './components/HomeView';
import { FocusView } from './components/FocusView';
import { WorksListView } from './components/WorksListView';
import { WorkDetailView } from './components/WorkDetailView';
import { WorkEditorModal } from './components/WorkEditorModal';
import { DevicesView } from './components/DevicesView';
import { QuestionsView } from './components/QuestionsView';
import { PastExamsView } from './components/PastExamsView';
import { ExamSolverView } from './components/ExamSolverView';
import { PdfViewerModal } from './components/PdfViewerModal';
import { AddPastExamModal } from './components/AddPastExamModal';
import { QuizView } from './components/QuizView';
import { DiagramStudioView } from './components/DiagramStudioView';
import { TutorDrawer, type TutorMode } from './components/TutorDrawer';
import {
  loadCustomWorks,
  loadEditedWorksMap,
  loadProgress,
  mergeWorks,
  saveCustomWorks,
  saveEditedWorksMap,
  saveProgress,
} from './utils/storage';
import type { PastExamPaper } from './types/pastExams';
import type { AppView, ExamAttempt, UserProgress, Work, WorkCategory } from './types/literature';

function parseHashToView(): AppView {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { name: 'home' };
  const parts = raw.split('/');
  switch (parts[0]) {
    case 'focus':
      return { name: 'focus', exam: parts[1] === '8282' ? '8282' : '8281' };
    case 'works': {
      const cat = parts[1] as WorkCategory | 'all' | undefined;
      return { name: 'works', category: cat || 'all', filter: 'all' };
    }
    case 'work':
      return parts[1] ? { name: 'work', id: decodeURIComponent(parts[1]) } : { name: 'works' };
    case 'devices':
      return { name: 'devices' };
    case 'questions':
      return { name: 'questions' };
    case 'past-exams':
      return { name: 'past-exams' };
    case 'exam-solver':
      return parts[1]
        ? { name: 'exam-solver', examId: decodeURIComponent(parts[1]) }
        : { name: 'past-exams' };
    case 'quiz':
      return { name: 'quiz' };
    case 'studio':
      return { name: 'studio' };
    default:
      return { name: 'home' };
  }
}

function viewToHash(view: AppView): string {
  switch (view.name) {
    case 'home':
      return '#/';
    case 'focus':
      return `#/focus/${view.exam || '8281'}`;
    case 'works':
      return `#/works/${view.category || 'all'}`;
    case 'work':
      return `#/work/${encodeURIComponent(view.id)}`;
    case 'devices':
      return '#/devices';
    case 'questions':
      return '#/questions';
    case 'past-exams':
      return '#/past-exams';
    case 'exam-solver':
      return `#/exam-solver/${encodeURIComponent(view.examId)}`;
    case 'quiz':
      return '#/quiz';
    case 'studio':
      return '#/studio';
  }
}

export default function App() {
  const [view, setView] = useState<AppView>(() => parseHashToView());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [customWorks, setCustomWorks] = useState<Work[]>(() => loadCustomWorks());
  const [editedMap, setEditedMap] = useState<Record<string, Work>>(() => loadEditedWorksMap());
  const [customExams, setCustomExams] = useState<PastExamPaper[]>(() => loadCustomExams());

  const [editorState, setEditorState] = useState<{ open: boolean; work?: Work }>({ open: false });
  const [addExamOpen, setAddExamOpen] = useState(false);
  const [pdfModal, setPdfModal] = useState<{
    exam: PastExamPaper;
    tab: 'exam' | 'solution';
  } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<{
    text: string;
    mode: TutorMode;
    nonce: number;
  } | null>(null);

  const works = useMemo(
    () => mergeWorks(DEFAULT_WORKS, customWorks, editedMap),
    [customWorks, editedMap]
  );

  const pastExams = useMemo(
    () => [...customExams, ...BUNDLED_PAST_EXAMS],
    [customExams]
  );

  // Sync hash changes (browser Back / Forward)
  useEffect(() => {
    const onHashChange = () => setView(parseHashToView());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Ctrl+K / Cmd+K Quick Search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Persist state in browser localStorage
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveCustomWorks(customWorks);
  }, [customWorks]);

  useEffect(() => {
    saveEditedWorksMap(editedMap);
  }, [editedMap]);

  useEffect(() => {
    saveCustomExams(customExams);
  }, [customExams]);

  const navigate = (next: AppView) => {
    setView(next);
    window.location.hash = viewToHash(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (next.name === 'work') {
      setProgress((prev) =>
        prev.lastVisitedWorkId === next.id
          ? prev
          : { ...prev, lastVisitedWorkId: next.id }
      );
    }
  };

  const toggleFavorite = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      favoriteWorkIds: prev.favoriteWorkIds.includes(id)
        ? prev.favoriteWorkIds.filter((x) => x !== id)
        : [...prev.favoriteWorkIds, id],
    }));
  };

  const toggleLearned = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      learnedWorkIds: prev.learnedWorkIds.includes(id)
        ? prev.learnedWorkIds.filter((x) => x !== id)
        : [...prev.learnedWorkIds, id],
    }));
  };

  const toggleSyllabusCheck = (rowId: string) => {
    setProgress((prev) => ({
      ...prev,
      checkedSyllabusIds: prev.checkedSyllabusIds.includes(rowId)
        ? prev.checkedSyllabusIds.filter((x) => x !== rowId)
        : [...prev.checkedSyllabusIds, rowId],
    }));
  };

  const toggleMasteredDevice = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      masteredDeviceIds: prev.masteredDeviceIds.includes(id)
        ? prev.masteredDeviceIds.filter((x) => x !== id)
        : [...prev.masteredDeviceIds, id],
    }));
  };

  const saveAttempt = (attempt: ExamAttempt) => {
    setProgress((prev) => ({
      ...prev,
      examHistory: [attempt, ...prev.examHistory].slice(0, 20),
    }));
  };

  const handleSaveWork = (work: Work, isNew: boolean) => {
    if (isNew) {
      setCustomWorks((prev) => [work, ...prev]);
    } else if (customWorks.some((w) => w.id === work.id)) {
      setCustomWorks((prev) => prev.map((w) => (w.id === work.id ? work : w)));
    } else {
      setEditedMap((prev) => ({ ...prev, [work.id]: work }));
    }
    setEditorState({ open: false });
    navigate({ name: 'work', id: work.id });
  };

  const handleDeleteCustomWork = (id: string) => {
    setCustomWorks((prev) => prev.filter((w) => w.id !== id));
    navigate({ name: 'works', category: 'all', filter: 'all' });
  };

  const openTutorWithPrompt = (text?: string, mode: TutorMode = 'general') => {
    if (text) {
      setPendingPrompt({ text, mode, nonce: Date.now() });
    }
    setTutorOpen(true);
  };

  const activeWork =
    view.name === 'work' ? works.find((w) => w.id === view.id) || null : null;

  const activeExam =
    view.name === 'exam-solver' ? pastExams.find((e) => e.id === view.examId) || null : null;

  const handleSaveCustomExam = (exam: PastExamPaper) => {
    setCustomExams((prev) => [exam, ...prev]);
    setAddExamOpen(false);
  };

  const handleDeleteCustomExam = (examId: string) => {
    setCustomExams((prev) => prev.filter((e) => e.id !== examId));
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF7F2] text-[#1E1B4B] lg:flex lg:flex-row">
      {/* Right-hand RTL Sidebar (Desktop sticky + Mobile drawer/topbar) */}
      <Sidebar
        currentView={view}
        works={works}
        pastExamsCount={pastExams.length}
        progress={progress}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenTutor={() => openTutorWithPrompt()}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <main className="flex-1">
          {view.name === 'home' && (
            <HomeView
              works={works}
              pastExamsCount={pastExams.length}
              progress={progress}
              onNavigate={navigate}
              onToggleFavorite={toggleFavorite}
              onOpenSearch={() => setSearchOpen(true)}
              onOpenTutor={(prompt) => openTutorWithPrompt(prompt, 'practice')}
            />
          )}

          {view.name === 'focus' && (
            <FocusView
              key={view.exam || '8281'}
              initialExam={view.exam || '8281'}
              works={works}
              progress={progress}
              onToggleSyllabusCheck={toggleSyllabusCheck}
              onNavigate={navigate}
            />
          )}

          {view.name === 'works' && (
            <WorksListView
              key={`${view.category || 'all'}-${view.filter || 'all'}`}
              works={works}
              progress={progress}
              initialCategory={view.category || 'all'}
              initialFilter={view.filter || 'all'}
              onNavigate={navigate}
              onToggleFavorite={toggleFavorite}
              onOpenAddModal={() => setEditorState({ open: true })}
            />
          )}

          {view.name === 'work' &&
            (activeWork ? (
              <WorkDetailView
                work={activeWork}
                pastExams={pastExams}
                progress={progress}
                onNavigate={navigate}
                onToggleFavorite={toggleFavorite}
                onToggleLearned={toggleLearned}
                onEdit={(w) => setEditorState({ open: true, work: w })}
                onDeleteCustom={activeWork.isCustom ? handleDeleteCustomWork : undefined}
                onOpenPdf={(exam, tab = 'exam') => setPdfModal({ exam, tab })}
                onAskTutor={(prompt, mode) => openTutorWithPrompt(prompt, mode)}
              />
            ) : (
              <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
                <h1 className="font-serif text-3xl font-bold text-[#1E1B4B]">היצירה לא נמצאה</h1>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'works', category: 'all', filter: 'all' })}
                  className="px-5 py-2.5 rounded-xl bg-[#5B3FD9] text-white text-sm font-semibold cursor-pointer"
                >
                  חזרה לספריית היצירות
                </button>
              </div>
            ))}

          {view.name === 'devices' && (
            <DevicesView
              progress={progress}
              onToggleMastered={toggleMasteredDevice}
            />
          )}

          {view.name === 'questions' && (
            <QuestionsView
              works={works}
              onNavigate={navigate}
              onAskTutor={(prompt, mode) => openTutorWithPrompt(prompt, mode)}
            />
          )}

          {view.name === 'past-exams' && (
            <PastExamsView
              exams={pastExams}
              works={works}
              onStartSolver={(examId) => navigate({ name: 'exam-solver', examId })}
              onOpenPdf={(exam, tab = 'exam') => setPdfModal({ exam, tab })}
              onOpenAddModal={() => setAddExamOpen(true)}
              onDeleteCustomExam={handleDeleteCustomExam}
            />
          )}

          {view.name === 'exam-solver' &&
            (activeExam ? (
              <ExamSolverView
                exam={activeExam}
                onBack={() => navigate({ name: 'past-exams' })}
                onOpenPdf={(exam, tab = 'exam') => setPdfModal({ exam, tab })}
              />
            ) : (
              <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
                <h1 className="font-serif text-3xl font-bold text-[#1E1B4B]">השאלון לא נמצא</h1>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'past-exams' })}
                  className="px-5 py-2.5 rounded-xl bg-[#5B3FD9] text-white text-sm font-semibold cursor-pointer"
                >
                  חזרה לספריית השאלונים
                </button>
              </div>
            ))}

          {view.name === 'quiz' && (
            <QuizView
              progress={progress}
              onSaveAttempt={saveAttempt}
              onNavigate={navigate}
            />
          )}

          {view.name === 'studio' && <DiagramStudioView />}
        </main>

        <footer className="border-t border-[#E6E0D6] bg-white/70 mt-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
            <div className="font-medium text-[#1E1B4B]">
              ספרות בקליק — הכנה עצמאית לבגרות בספרות כללי (שאלונים 8281 ו-8282, תשפ״ז 2027)
            </div>
            <div>
              התוכן מבוסס על דפי המיקוד שצירפת; יש לוודא יצירות וציטוטים מול המורה והטקסט המקורי.
            </div>
          </div>
        </footer>
      </div>

      <QuickSearchModal
        open={searchOpen}
        works={works}
        pastExams={pastExams}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />

      {editorState.open && (
        <WorkEditorModal
          initialWork={editorState.work}
          onSave={handleSaveWork}
          onClose={() => setEditorState({ open: false })}
        />
      )}

      {pdfModal && (
        <PdfViewerModal
          exam={pdfModal.exam}
          initialTab={pdfModal.tab}
          onClose={() => setPdfModal(null)}
        />
      )}

      {addExamOpen && (
        <AddPastExamModal
          works={works}
          onSave={handleSaveCustomExam}
          onClose={() => setAddExamOpen(false)}
        />
      )}

      <TutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        activeWork={activeWork}
        pendingPrompt={pendingPrompt}
      />
    </div>
  );
}
