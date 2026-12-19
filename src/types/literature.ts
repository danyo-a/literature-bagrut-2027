export type WorkCategory =
  | 'short-story'
  | 'poetry'
  | 'novel'
  | 'drama';

export type ExamCode = '8281' | '8282' | 'both';

export interface CharacterItem {
  name: string;
  role: string;
  description: string;
}

export interface DeviceItem {
  name: string;
  example: string;
  meaning: string;
}

export interface ProgressiveQuestion {
  id: string;
  question: string;
  hint: string;
  outline: string[];
  modelAnswer: string;
  examTag?: string;
}

export interface Work {
  id: string;
  title: string;
  author: string;
  category: WorkCategory;
  exam: ExamCode;
  sectionLabel: string;
  syllabusNote?: string;
  isMandatoryFocus?: boolean;
  isCustom?: boolean;
  summary: string;
  characters: CharacterItem[];
  themes: string[];
  devices: DeviceItem[];
  endingAnalysis: string;
  bagrutPoints: string[];
  sampleQuestions: ProgressiveQuestion[];
  selfPracticeQuestions: string[];
}

export interface SyllabusRow {
  id: string;
  included: boolean;
  text: string;
  linkedWorkIds?: string[];
  note?: string;
  mandatory?: boolean;
}

export interface SyllabusSection {
  id: string;
  title: string;
  subtitle?: string;
  rows: SyllabusRow[];
  callout?: string;
}

export interface SyllabusExam {
  code: '8281' | '8282';
  title: string;
  termLabel: string;
  structureNote: string;
  sections: SyllabusSection[];
}

export interface LiteraryDeviceTerm {
  id: string;
  term: string;
  group: 'ציור לשון' | 'מצלול וחזרה' | 'מבנה ושיר' | 'עלילה ודמויות';
  definition: string;
  example: string;
  bagrutTip: string;
}

export interface QuizQuestion {
  id: string;
  category: WorkCategory | 'devices';
  exam: ExamCode;
  workId?: string;
  workTitle: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamAttempt {
  id: string;
  date: string;
  mode: 'practice' | 'final';
  score: number;
  correctCount: number;
  totalCount: number;
  topicLabel: string;
}

export interface UserProgress {
  learnedWorkIds: string[];
  favoriteWorkIds: string[];
  checkedSyllabusIds: string[];
  masteredDeviceIds: string[];
  lastVisitedWorkId: string | null;
  examHistory: ExamAttempt[];
}

export interface LayeredDiagramTemplate {
  id: string;
  title: string;
  subtitle: string;
  examLabel: string;
  svg: string;
}

export type AppView =
  | { name: 'home' }
  | { name: 'focus'; exam?: '8281' | '8282' }
  | { name: 'works'; category?: WorkCategory | 'all'; filter?: 'all' | 'favorites' | 'learned' | '8281' | '8282' }
  | { name: 'work'; id: string }
  | { name: 'devices' }
  | { name: 'questions' }
  | { name: 'past-exams' }
  | { name: 'exam-solver'; examId: string }
  | { name: 'quiz' }
  | { name: 'studio' };

export const CATEGORY_LABELS: Record<WorkCategory, string> = {
  'short-story': 'סיפורים קצרים',
  poetry: 'שירה',
  novel: 'רומנים ונובלות',
  drama: 'דרמה',
};
