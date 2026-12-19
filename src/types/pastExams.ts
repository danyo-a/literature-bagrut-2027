export type FocusAlignment = 'match' | 'out' | 'unclear';

export type ExamTopicKey = 'short-story' | 'drama' | 'novel' | 'poetry';

export interface PastExamQuestion {
  id: string;
  examId: string;
  examCode: '8281' | '8282';
  yearHebrew: string;
  yearGregorian: number;
  season: 'קיץ' | 'חורף';
  sectionId: string;
  sectionTitle: string;
  topicKey: ExamTopicKey;
  number: string;
  points: number;
  pointsLabel: string;
  workLabel: string;
  linkedWorkIds: string[];
  groupLabel?: string;
  prompt: string;
  sourceLabel: string;
  focus2027: FocusAlignment;
  focusNote: string;
  hint: string;
  solutionGuideSummary?: string;
  solutionGuideSource?: string;
  aiSampleAnswer?: string;
  needsManualReview?: boolean;
}

export interface PastExamSection {
  id: string;
  topicKey: ExamTopicKey;
  title: string;
  instructions: string;
  requiredCount: number;
  pointsPerSection: number;
  mandatory: boolean;
  choiceGroup?: string; // sections sharing choiceGroup: pick 1 section
  questions: PastExamQuestion[];
}

export interface PastExamPaper {
  id: string;
  examCode: '8281' | '8282';
  yearHebrew: string;
  yearGregorian: number;
  season: 'קיץ' | 'חורף';
  title: string;
  officialTitle: string;
  durationLabel: string;
  durationMinutes: number;
  topicsLabel: string[];
  totalQuestionsCount: number;
  pdfUrl?: string;
  solutionPdfUrl?: string;
  solutionSourceLabel?: string;
  isOfficialRubric: boolean;
  instructions: string[];
  requiredSectionsRule: string;
  requiredSectionsCount: number;
  sections: PastExamSection[];
  isCustom?: boolean;
}

export interface ExamAnswerFeedback {
  goodPoints: string[];
  missingPoints: string[];
  textGroundingTip: string;
  improvementSuggestion: string;
  estimatedScore: number;
  maxPoints: number;
  scoreBasis: string;
  source: 'ai' | 'local';
  aiModelAnswer?: string;
}

export interface SavedExamDraft {
  examId: string;
  selectedSectionIds: string[];
  selectedQuestionIds: string[];
  answers: Record<string, string>;
  updatedAt: string;
  completed?: boolean;
  feedbackByQuestion?: Record<string, ExamAnswerFeedback>;
}
