import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Standard v1 client for text/chat Interactions API (gemini-helium)
function getTextClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Dedicated v1beta client for Nano Banana 3 layered SVG generation
function getImageBetaClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      timeout: 300_000,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

interface TutorHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

const TUTOR_SYSTEM_INSTRUCTION = `אתה "המורה לספרות" — מורה פרטי סבלני, בהיר ומדויק לתלמידי תיכון בישראל המתכוננים לבגרות בספרות כללי (שאלונים 8281 ו-8282, מועדי תשפ״ז 2027).

כללי הוראה מחייבים:
1. דבר בעברית טבעית, ברורה, מעודדת ובגובה העיניים של תלמידי תיכון.
2. בסס את כל התשובות והמשוב שלך על היצירה, הדמויות, האמצעים הספרותיים וראיות ממשיות מן הטקסט (אירועים, תיאורים, מבנה, שפה).
3. איסור חמור על המצאת ציטוטים! לעולם אל תמציא ציטוטים שאינם ידועים לך בוודאות מלאה או שלא סופקו לך בהקשר. אם חסר מידע, ציין זאת במפורש ("אין לי כרגע ציטוט מדויק מול העיניים, אך באירוע שבו...") או הפנה את התלמיד לבדוק בטקסט המלא של היצירה / בקובץ ה-PDF המקורי.
4. כאשר התלמיד מבקש רמז — תן רמז מדורג בלבד ואל תחשוף עדיין את התשובה המלאה.
5. כאשר התלמיד כותב תשובה לתרגול — בדוק אותה לפי "כלל הזהב" ל-4 חלקי תשובה (טענה ישירה, הוכחה מהטקסט בלי סיכום עלילה, אמצעי ספרותי + תרומתו למשמעות, סגירת מעגל לכל סעיפי השאלה), ותן משוב מובנה בשלושה חלקים קצרים: (א) מה טוב ומבוסס בתשובה, (ב) מה חסר או דורש חידוד, (ג) הצעה קצרה לשיפור.
6. שים לב להבדל בין שאלון 8281 לשאלון 8282 במועדי תשפ״ז 2027:
   - שאלון 8281 (שעתיים וחצי): בוחרים 3 פרקים מתוך 4 (33⅓ נקודות לכל פרק): סיפור קצר (עונים על 2 מתוך 3 שאלות), דרמה (שאלה 1), רומן ונובלה (שאלה 1), שירה (2 שאלות). אסור להדגים באמצעות אותה יצירה בשתי תשובות שונות.
   - שאלון 8282: פרק א׳ (שירה) הוא חובה (2 שאלות, 60 נקודות). מבין פרק ב׳ (דרמה) ופרק ג׳ (ספר קריאה) בוחרים פרק אחד ושאלה אחת (40 נקודות).
   - אל תציג רשימת יצירות כחומר בגרות רשמי מוחלט מעבר למיקוד שסופק בהקשר, והמלץ להפעיל את המסנן "רק שאלות שמתאימות למיקוד שלי" ולאמת בחירות ספציפיות מול המורה בכיתה.
7. כשנשאלים איך הכי מומלץ ללמוד או איך לבנות לו״ז, הדריך לפי השיטה המומלצת של האתר:
   - לפני שמתחילים: להבין את כללי הבחירה, לסנן לפי מיקוד תשפ״ז ולסמן מראש את הפרקים והגיבוי.
   - שיטת 4 השלבים לכל יצירה: (1) תמונה גדולה — תקציר, דמויות, רעיונות וניתוח סיום (10 דק׳), (2) אמצעים ספרותיים ותרומתם למשמעות בכרטיסיות הזיכרון (5 דק׳), (3) פתרון שאלת בגרות אמיתית לפני קריאת הפתרון (15–20 דק׳), (4) משוב ותיקון נקודה אחת לשיפור + סימון כ"נלמד" (5 דק׳).
   - חלוקה שבועית מומלצת: ימים 1–3 סיפור קצר ודרמה/ספר קריאה, ימים 4–5 שירה ישירות מקובצי ה-PDF המקוריים (לא לדחות ללילה האחרון!), יום 6 מבחני תרגול וכרטיסיות לחולשות, יום 7 סימולציה מלאה עם טיימר באזור "בגרויות משנים קודמות" -> "פתרון שאלון מלא".
   - כלל הזהב לכתיבת תשובה (במקום סיכום עלילה): טענה ברורה למילת השאלה + הוכחה מהטקסט + מונח ספרותי ומשמעותו + סגירת מעגל לשאלה.
   - טעויות נפוצות להזהיר מפניהן: שינון פסיבי של סיכומים וסיסמאות, חזרה על אותה יצירה בשני סעיפים ב-8281, דחיית שירה לסוף, ולמידה של יצירות מחוץ למיקוד.
   - אם התלמיד מציין כמה ימים נשארו ואיזה שאלון הוא עושה (8281, 8282 או שניהם) — בנה לו לו״ז יומי מותאם אישית, פרקטי ומעשי.
8. שמור על תשובות ממוקדות, מאורגנות בנקודות קצרות ונוחות לקריאה (עד ~220 מילים בתשובות רגילות, או עד ~350 מילים כשנדרש לו״ז למידה או תשובת בגרות מלאה לדוגמה).`;

const app = express();
app.use(express.json({ limit: '1mb' }));

// Simple in-memory rate-limit window per IP for AI routes
const requestWindows = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(req: express.Request, res: express.Response, maxPerMin = 25): boolean {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = requestWindows.get(key);
  if (!entry || now > entry.resetAt) {
    requestWindows.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMin) {
    res.status(429).json({
      error: 'RATE_LIMITED',
      message: 'יותר מדי בקשות בזמן קצר. אנא המתן מספר שניות ונסה שוב.',
    });
    return false;
  }
  entry.count += 1;
  return true;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/tutor/chat', async (req, res) => {
  if (!checkRateLimit(req, res, 30)) return;

  const ai = getTextClient();
  if (!ai) {
    return res.status(503).json({
      error: 'AI_NOT_CONFIGURED',
      message: 'שירות ה-AI אינו זמין כרגע. ניתן להמשיך במצב תרגול מקומי.',
    });
  }

  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const rawMode = typeof req.body?.mode === 'string' ? req.body.mode : 'general';
  const rawWorkContext = req.body?.workContext;
  const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];

  if (!rawMessage || rawMessage.length > 3000) {
    return res.status(400).json({
      error: 'INVALID_INPUT',
      message: 'אנא כתוב שאלה או תשובה תקינה (עד 3,000 תווים).',
    });
  }

  const allowedModes = new Set(['general', 'simple', 'practice', 'feedback', 'hint', 'study_plan']);
  const mode = allowedModes.has(rawMode) ? rawMode : 'general';

  const sanitizedHistory: TutorHistoryItem[] = rawHistory
    .slice(-8)
    .filter(
      (item: unknown): item is TutorHistoryItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as TutorHistoryItem).role === 'user' ||
          (item as TutorHistoryItem).role === 'assistant') &&
        typeof (item as TutorHistoryItem).text === 'string'
    )
    .map((item: TutorHistoryItem) => ({
      role: item.role,
      text: item.text.slice(0, 1500),
    }));

  let contextBlock = '';
  if (rawWorkContext && typeof rawWorkContext === 'object') {
    const title = typeof rawWorkContext.title === 'string' ? rawWorkContext.title.slice(0, 150) : '';
    const author =
      typeof rawWorkContext.author === 'string' ? rawWorkContext.author.slice(0, 150) : '';
    const category =
      typeof rawWorkContext.category === 'string' ? rawWorkContext.category.slice(0, 100) : '';
    const exam = typeof rawWorkContext.exam === 'string' ? rawWorkContext.exam.slice(0, 50) : '';
    const summary =
      typeof rawWorkContext.summary === 'string' ? rawWorkContext.summary.slice(0, 2000) : '';
    const themes = Array.isArray(rawWorkContext.themes)
      ? rawWorkContext.themes
          .slice(0, 8)
          .filter((t: unknown): t is string => typeof t === 'string')
          .map((t: string) => t.slice(0, 200))
          .join('; ')
      : '';
    const devices = Array.isArray(rawWorkContext.devices)
      ? rawWorkContext.devices
          .slice(0, 8)
          .filter((d: unknown): d is string => typeof d === 'string')
          .map((d: string) => d.slice(0, 200))
          .join('; ')
      : '';

    if (title) {
      contextBlock = `\n\nהקשר היצירה שנבחרה באתר (סמוך רק על מידע זה ועל ידיעה מאומתת, אל תמציא ציטוטים):\n- שם היצירה: ${title}\n- מחבר/ת: ${author}\n- קטגוריה / שאלון: ${category} (${exam})\n- תקציר: ${summary}\n- נושאים מרכזיים: ${themes}\n- אמצעים ספרותיים: ${devices}`;
    }
  }

  const modeHint: Record<string, string> = {
    general: '',
    simple: '\n\n[בקשת התלמיד: הסבר פשוט וברור בשפה של תלמידים.]',
    practice: '\n\n[בקשת התלמיד: הצג שאלה פתוחה אחת בסגנון בגרות על היצירה/הנושא, המתן לתשובת התלמיד ואל תחשוף את התשובה המלאה.]',
    feedback: '\n\n[בקשת התלמיד: תן משוב מבוסס טקסט וראיות על התשובה שהתלמיד כתב לפי כלל 4 החלקים (טענה, ראיה, אמצעי ספרותי + משמעות, סגירת מעגל).]',
    hint: '\n\n[בקשת התלמיד: תן רמז מכוון בלבד לפני חשיפת התשובה המלאה.]',
    study_plan: '\n\n[בקשת התלמיד: הדרכה ממוקדת איך הכי מומלץ ללמוד לבגרות (8281/8282 תשפ״ז) — שלב את שיטת 4 השלבים, תעדוף פרקים, כלל הזהב ל-4 חלקי תשובה וסימולציה עם טיימר, והצע לבנות לו״ז יומי מותאם אם יציין כמה ימים נשארו ואיזה שאלון הוא עושה.]',
  };

  const historyLines = sanitizedHistory
    .map((h) => `${h.role === 'user' ? 'תלמיד' : 'מורה'}: ${h.text}`)
    .join('\n\n');

  const combinedInput = [
    historyLines ? `היסטוריית השיחה:\n${historyLines}` : '',
    `הודעה נוכחית של התלמיד:\n${rawMessage}${modeHint[mode] || ''}`,
  ]
    .filter(Boolean)
    .join('\n\n---\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `${TUTOR_SYSTEM_INSTRUCTION}${contextBlock}`,
      input: combinedInput,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      return res.status(502).json({
        error: 'EMPTY_RESPONSE',
        message: 'לא התקבלה תשובה מלאה מהשירות. נסה לנסח את השאלה מחדש.',
      });
    }

    return res.json({ reply, source: 'ai' });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 500;
    const message = err instanceof Error ? err.message : String(err);
    console.error('Tutor API error:', status, message);

    if (status === 400 || status === 403 || message.includes('API_KEY_INVALID')) {
      return res.status(403).json({
        error: 'API_KEY_ERROR',
        message: 'מפתח ה-AI אינו תקף או חסר הרשאה. בדוק את הגדרות ה-Secrets, או המשך במצב תרגול מקומי.',
      });
    }
    if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
      return res.status(429).json({
        error: 'QUOTA_EXCEEDED',
        message: 'המכסה של שירות ה-AI נוצלה כרגע. המשך בינתיים במצב תרגול מקומי.',
      });
    }
    return res.status(502).json({
      error: 'UPSTREAM_ERROR',
      message: 'לא ניתן להתחבר כרגע למורה ה-AI. ניתן להמשיך במצב תרגול מקומי.',
    });
  }
});

// Structured Bagrut Exam Answer Feedback (gemini-helium)
app.post('/api/exams/feedback', async (req, res) => {
  if (!checkRateLimit(req, res, 30)) return;

  const ai = getTextClient();
  if (!ai) {
    return res.status(503).json({
      error: 'AI_NOT_CONFIGURED',
      message: 'שירות ה-AI אינו זמין כרגע. מוצג משוב לימודי מקומי בלבד.',
    });
  }

  const questionPrompt =
    typeof req.body?.questionPrompt === 'string' ? req.body.questionPrompt.trim().slice(0, 2500) : '';
  const workLabel =
    typeof req.body?.workLabel === 'string' ? req.body.workLabel.trim().slice(0, 200) : '';
  const studentAnswer =
    typeof req.body?.studentAnswer === 'string' ? req.body.studentAnswer.trim().slice(0, 6000) : '';
  const maxPointsRaw = Number(req.body?.maxPoints);
  const maxPoints =
    Number.isFinite(maxPointsRaw) && maxPointsRaw > 0 && maxPointsRaw <= 100
      ? Math.round(maxPointsRaw * 10) / 10
      : 33.3;
  const solutionGuideSummary =
    typeof req.body?.solutionGuideSummary === 'string'
      ? req.body.solutionGuideSummary.trim().slice(0, 3000)
      : '';
  const solutionGuideSource =
    typeof req.body?.solutionGuideSource === 'string'
      ? req.body.solutionGuideSource.trim().slice(0, 200)
      : '';
  const isOfficialRubric = Boolean(req.body?.isOfficialRubric);
  const requestModelAnswer = Boolean(req.body?.requestModelAnswer);

  if (!questionPrompt || (!studentAnswer && !requestModelAnswer)) {
    return res.status(400).json({
      error: 'INVALID_INPUT',
      message: 'חסרים נוסח השאלה או תשובת התלמיד להערכה.',
    });
  }

  const rubricNotice = isOfficialRubric
    ? 'סופק מחוון רשמי — התבסס עליו בהערכה.'
    : solutionGuideSummary
      ? `שים לב: לא צורף מחוון רשמי של משרד החינוך, אלא הצעת פתרון (${solutionGuideSource || 'מורה לספרות / יואל גבע'}). לכן יש להדגיש שכל ציון הוא "ניקוד משוער בלבד".`
      : 'שים לב: לא צורף מחוון רשמי או הצעת פתרון לשאלה זו. תן משוב לימודי ו"ניקוד משוער בלבד".';

  const systemInstruction = `אתה בודק בגרויות מנוסה בספרות כללי בישראל (שאלונים 8281 ו-8282).
החזר תמיד JSON תקין בלבד בהתאם לסכמה שסופקה. כל הטקסטים יהיו בעברית טבעית, מדויקת ומעודדת.
כללים מחייבים:
1. איסור חמור על המצאת ציטוטים מן היצירה! אל תמציא ציטוטים שאינם מופיעים בשאלה או בהצעת הפתרון. הפנה לאירועים, דמויות, מבנה או פרטים מהטקסט וכתוב לבדוק ניסוח מדויק בטקסט המקורי.
2. ${rubricNotice}
3. הענק ציון משוער ריאלי בין 0 ל-${maxPoints} לפי איכות התשובה (ענה לשאלה, עומק ניתוח, ביסוס בטקסט, אמצעים ספרותיים, מבנה והבעה). אם התלמיד לא כתב תשובה כלל ורק ביקש תשובה לדוגמה, הענק 0.
4. אם requestModelAnswer הוא true, כתוב שדה aiModelAnswer ובו תשובה לדוגמה מלאה ומנומקת בעברית ברמת בגרות (ללא המצאת ציטוטים). אם false, השאר מחרוזת ריקה "".`;

  const userPrompt = [
    `יצירה / נושא: ${workLabel || 'כללי'}`,
    `ניקוד מרבי לשאלה: ${maxPoints}`,
    `נוסח השאלה המקורי:\n${questionPrompt}`,
    solutionGuideSummary ? `עיקרי הצעת הפתרון / המחוון שצורף:\n${solutionGuideSummary}` : '',
    studentAnswer
      ? `תשובת התלמיד:\n${studentAnswer}`
      : 'התלמיד לא כתב תשובה וביקש תשובה לדוגמה בלבד.',
    requestModelAnswer
      ? 'אנא כלול גם תשובה מלאה לדוגמה בשדה aiModelAnswer (תישא סימון ברור שנוצרה ע"י AI).'
      : 'אין צורך לכתוב תשובה מלאה לדוגמה (השאר את aiModelAnswer ריק).',
  ]
    .filter(Boolean)
    .join('\n\n---\n\n');

  const responseSchema = {
    type: 'object',
    properties: {
      goodPoints: {
        type: 'array',
        items: { type: 'string' },
        description: 'נקודות חוזק: מה התלמיד עשה היטב (2-4 נקודות קצרות)',
      },
      missingPoints: {
        type: 'array',
        items: { type: 'string' },
        description: 'מה חסר בתשובה או דורש הרחבה (2-4 נקודות קצרות)',
      },
      textGroundingTip: {
        type: 'string',
        description: 'כיצד לבסס את התשובה טוב יותר על היצירה והראיות מתוכה (ללא המצאת ציטוטים)',
      },
      improvementSuggestion: {
        type: 'string',
        description: 'הצעה קונקרטית וממוקדת לשיפור התשובה',
      },
      estimatedScore: {
        type: 'number',
        description: `ניקוד משוער בין 0 ל-${maxPoints}`,
      },
      scoreBasis: {
        type: 'string',
        description: 'בסיס ההערכה (למשל: הערכה לימודית משוערת עפ״י הצעת פתרון, אינה מחוון רשמי)',
      },
      aiModelAnswer: {
        type: 'string',
        description: 'תשובה מלאה לדוגמה אם התבקשה, אחרת מחרוזת ריקה',
      },
    },
    required: [
      'goodPoints',
      'missingPoints',
      'textGroundingTip',
      'improvementSuggestion',
      'estimatedScore',
      'scoreBasis',
      'aiModelAnswer',
    ],
  };

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: userPrompt,
      response_format: {
        type: 'json_schema',
        schema: responseSchema,
      },
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return res.status(502).json({
        error: 'EMPTY_RESPONSE',
        message: 'לא התקבל משוב מלא מהשירות.',
      });
    }

    const parsed = JSON.parse(rawText) as {
      goodPoints?: unknown;
      missingPoints?: unknown;
      textGroundingTip?: unknown;
      improvementSuggestion?: unknown;
      estimatedScore?: unknown;
      scoreBasis?: unknown;
      aiModelAnswer?: unknown;
    };

    const scoreVal = Number(parsed.estimatedScore);
    const clampedScore = Number.isFinite(scoreVal)
      ? Math.max(0, Math.min(maxPoints, Math.round(scoreVal * 2) / 2))
      : 0;

    return res.json({
      goodPoints: Array.isArray(parsed.goodPoints)
        ? parsed.goodPoints.filter((x: unknown): x is string => typeof x === 'string').slice(0, 6)
        : [],
      missingPoints: Array.isArray(parsed.missingPoints)
        ? parsed.missingPoints.filter((x: unknown): x is string => typeof x === 'string').slice(0, 6)
        : [],
      textGroundingTip:
        typeof parsed.textGroundingTip === 'string' ? parsed.textGroundingTip.slice(0, 1000) : '',
      improvementSuggestion:
        typeof parsed.improvementSuggestion === 'string'
          ? parsed.improvementSuggestion.slice(0, 1000)
          : '',
      estimatedScore: studentAnswer ? clampedScore : 0,
      maxPoints,
      scoreBasis:
        typeof parsed.scoreBasis === 'string' && parsed.scoreBasis.trim()
          ? parsed.scoreBasis.slice(0, 300)
          : isOfficialRubric
            ? 'הערכה לפי מחוון מצורף'
            : 'ניקוד משוער בלבד (אין מחוון רשמי של משרד החינוך)',
      source: 'ai',
      aiModelAnswer:
        requestModelAnswer && typeof parsed.aiModelAnswer === 'string' && parsed.aiModelAnswer.trim()
          ? parsed.aiModelAnswer.trim().slice(0, 4000)
          : undefined,
    });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 500;
    const message = err instanceof Error ? err.message : String(err);
    console.error('Exam feedback API error:', status, message);
    return res.status(status === 429 ? 429 : 502).json({
      error: 'UPSTREAM_ERROR',
      message: 'לא ניתן להפיק משוב AI כרגע. מוצג משוב לימודי מקומי.',
    });
  }
});

// Nano Banana 3 (gemini-nano-banana-3) Layered SVG Generator (v1beta)
app.post('/api/diagrams/generate', async (req, res) => {
  if (!checkRateLimit(req, res, 8)) return;

  const imageBetaAi = getImageBetaClient();
  if (!imageBetaAi) {
    return res.status(503).json({
      error: 'AI_NOT_CONFIGURED',
      message: 'נדרש מפתח API פעיל (בתשלום עבור Nano Banana 3) כדי ליצור תרשימי שכבות מותאמים אישית.',
    });
  }

  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (!prompt || prompt.length > 600) {
    return res.status(400).json({
      error: 'INVALID_INPUT',
      message: 'אנא הזן תיאור קצר של התרשים הספרותי (עד 600 תווים).',
    });
  }

  try {
    const interaction = await imageBetaAi.interactions.create({
      model: 'gemini-nano-banana-3',
      input: `Create a clean, modern flat educational diagram illustration with well-separated named SVG <g> layers representing the following Israeli high school literature concept. Use soft warm cream (#FAF7F2), deep indigo (#1E1B4B), purple (#5B3FD9), and academic blue (#2563EB) tones. Keep typography minimal and legible with clean shapes so students can toggle layers, rearrange elements, edit labels, and recolor parts. Concept: ${prompt}`,
      generation_config: {
        image_config: {
          task: 'svg_layering',
        },
        thinking_level: 'medium',
      },
      store: false,
    });

    let svgText: string | null = null;
    let previewUrl: string | null = null;

    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'image' && block.data) {
            const mimeType = block.mime_type || 'image/png';
            if (mimeType === 'image/svg+xml') {
              svgText = Buffer.from(block.data, 'base64').toString('utf-8');
            } else if (!previewUrl) {
              previewUrl = `data:${mimeType};base64,${block.data}`;
            }
          }
        }
      }
    }

    if (!svgText) {
      return res.status(502).json({
        error: 'NO_SVG_OUTPUT',
        message: 'המודל לא החזיר שכבות SVG עבור התיאור הזה. נסה ניסוח אחר.',
      });
    }

    return res.json({ svg: svgText, previewUrl });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 500;
    const message = err instanceof Error ? err.message : String(err);
    console.error('Diagram SVG generation error:', status, message);

    if (status === 403 || status === 400) {
      return res.status(403).json({
        error: 'PAID_KEY_REQUIRED',
        message:
          'יצירת שכבות SVG עם Nano Banana 3 דורשת מפתח API בתשלום מוגדר ב-Settings > Secrets. בינתיים אפשר לערוך את כל התרשימים המוכנים שבסדנה!',
      });
    }
    if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
      return res.status(429).json({
        error: 'QUOTA_EXCEEDED',
        message: 'מכסת יצירת התרשימים מוצתה כרגע. ניתן לערוך את התרשימים הקיימים בסדנה.',
      });
    }
    return res.status(502).json({
      error: 'UPSTREAM_ERROR',
      message: 'לא הצלחנו ליצור תרשים כרגע. נסה שוב מאוחר יותר או ערוך את התרשימים המוכנים.',
    });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sifrut BeClick server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
