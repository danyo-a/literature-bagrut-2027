import { POETRY_WORKS } from './poetryWorks';
import { PROSE_AND_DRAMA_WORKS } from './proseAndDramaWorks';
import type { Work } from '../types/literature';

/**
 * מאגר היצירות המובנה של האתר.
 * להוספת יצירה חדשה לצמיתות בקוד, פשוט הוסיפו אובייקט חדש ב-poetryWorks.ts או ב-proseAndDramaWorks.ts.
 * בנוסף, משתמשים יכולים להוסיף ולערוך יצירות ישירות מהממשק (נשמר בדפדפן).
 */
export const DEFAULT_WORKS: Work[] = [...POETRY_WORKS, ...PROSE_AND_DRAMA_WORKS];
