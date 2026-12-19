import { EXAM_8281_SUMMER_2025 } from './exam8281Summer2025';
import { EXAM_8281_WINTER_2026 } from './exam8281Winter2026';
import { EXAM_8281_SUMMER_2026 } from './exam8281Summer2026';
import {
  EXAM_8282_SUMMER_2025,
  EXAM_8282_WINTER_2026,
  EXAM_8282_SUMMER_2026,
} from './exam8282All';
import type { PastExamPaper, PastExamQuestion, SavedExamDraft } from '../../types/pastExams';

export const BUNDLED_PAST_EXAMS: PastExamPaper[] = [
  EXAM_8281_SUMMER_2026,
  EXAM_8282_SUMMER_2026,
  EXAM_8281_WINTER_2026,
  EXAM_8282_WINTER_2026,
  EXAM_8281_SUMMER_2025,
  EXAM_8282_SUMMER_2025,
];

const CUSTOM_EXAMS_KEY = 'sifrut_beclick_custom_past_exams_v1';
const EXAM_DRAFTS_KEY = 'sifrut_beclick_exam_drafts_v1';
const SINGLE_ANSWERS_KEY = 'sifrut_beclick_single_exam_answers_v1';

export function getAllQuestions(exams: PastExamPaper[]): PastExamQuestion[] {
  return exams.flatMap((exam) => exam.sections.flatMap((sec) => sec.questions));
}

export function getQuestionsForWork(exams: PastExamPaper[], workId: string): PastExamQuestion[] {
  return getAllQuestions(exams).filter((q) => q.linkedWorkIds.includes(workId));
}

export function loadCustomExams(): PastExamPaper[] {
  try {
    const raw = localStorage.getItem(CUSTOM_EXAMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomExams(exams: PastExamPaper[]): void {
  try {
    localStorage.setItem(CUSTOM_EXAMS_KEY, JSON.stringify(exams));
  } catch {
    // ignore
  }
}

export function loadExamDrafts(): Record<string, SavedExamDraft> {
  try {
    const raw = localStorage.getItem(EXAM_DRAFTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveExamDrafts(drafts: Record<string, SavedExamDraft>): void {
  try {
    localStorage.setItem(EXAM_DRAFTS_KEY, JSON.stringify(drafts));
  } catch {
    // ignore
  }
}

export function loadSingleAnswers(): Record<string, string> {
  try {
    const raw = localStorage.getItem(SINGLE_ANSWERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSingleAnswers(answers: Record<string, string>): void {
  try {
    localStorage.setItem(SINGLE_ANSWERS_KEY, JSON.stringify(answers));
  } catch {
    // ignore
  }
}
