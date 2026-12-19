import type { UserProgress, Work } from '../types/literature';

const PROGRESS_KEY = 'sifrut_beclick_progress_v1';
const CUSTOM_WORKS_KEY = 'sifrut_beclick_custom_works_v1';
const EDITED_WORKS_KEY = 'sifrut_beclick_edited_works_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  learnedWorkIds: [],
  favoriteWorkIds: [],
  checkedSyllabusIds: [],
  masteredDeviceIds: [],
  lastVisitedWorkId: null,
  examHistory: [],
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      learnedWorkIds: Array.isArray(parsed.learnedWorkIds) ? parsed.learnedWorkIds : [],
      favoriteWorkIds: Array.isArray(parsed.favoriteWorkIds) ? parsed.favoriteWorkIds : [],
      checkedSyllabusIds: Array.isArray(parsed.checkedSyllabusIds) ? parsed.checkedSyllabusIds : [],
      masteredDeviceIds: Array.isArray(parsed.masteredDeviceIds) ? parsed.masteredDeviceIds : [],
      lastVisitedWorkId: typeof parsed.lastVisitedWorkId === 'string' ? parsed.lastVisitedWorkId : null,
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function loadCustomWorks(): Work[] {
  try {
    const raw = localStorage.getItem(CUSTOM_WORKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomWorks(works: Work[]): void {
  try {
    localStorage.setItem(CUSTOM_WORKS_KEY, JSON.stringify(works));
  } catch {
    // ignore
  }
}

export function loadEditedWorksMap(): Record<string, Work> {
  try {
    const raw = localStorage.getItem(EDITED_WORKS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveEditedWorksMap(map: Record<string, Work>): void {
  try {
    localStorage.setItem(EDITED_WORKS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function mergeWorks(baseWorks: Work[], customWorks: Work[], editedMap: Record<string, Work>): Work[] {
  const mergedBase = baseWorks.map((w) => (editedMap[w.id] ? { ...w, ...editedMap[w.id] } : w));
  return [...customWorks, ...mergedBase];
}
