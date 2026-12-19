import type { ExamAnswerFeedback, PastExamQuestion } from '../types/pastExams';

export interface EvaluateAnswerOptions {
  question: PastExamQuestion;
  studentAnswer: string;
  isOfficialRubric?: boolean;
  requestModelAnswer?: boolean;
}

function buildLocalFallbackFeedback({
  question,
  studentAnswer,
  isOfficialRubric,
  requestModelAnswer,
}: EvaluateAnswerOptions): ExamAnswerFeedback {
  const trimmed = studentAnswer.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const maxPoints = question.points || 33.3;

  const goodPoints: string[] = [];
  const missingPoints: string[] = [];

  if (wordCount === 0) {
    goodPoints.push('בחרת לתרגל שאלת בגרות מקורית ולבדוק את המבנה הנדרש.');
    missingPoints.push('עדיין לא נכתבה תשובה לניתוח והערכה.');
  } else {
    if (wordCount >= 40) {
      goodPoints.push(`כתבת תשובה מפותחת (${wordCount} מילים) עם בסיס טוב להרחבה.`);
    } else {
      goodPoints.push(`התחלת לגבש תשובה עניינית (${wordCount} מילים).`);
      missingPoints.push('התשובה קצרה יחסית לבגרות; כדאי להרחיב ולהדגים מתוך העלילה או השיר.');
    }

    const hasEvidenceCue =
      trimmed.includes('למשל') ||
      trimmed.includes('דוגמה') ||
      trimmed.includes('בסיום') ||
      trimmed.includes('בבית') ||
      trimmed.includes('בדמות') ||
      trimmed.includes('אירוע') ||
      trimmed.includes('שורה') ||
      trimmed.includes('"') ||
      trimmed.includes('״');

    if (hasEvidenceCue) {
      goodPoints.push('שילבת התייחסות לפרטים או להדגמה מתוך היצירה.');
    } else {
      missingPoints.push('חסר ביסוס מפורש בטקסט (אירוע, תיאור, מבנה או דוגמה מדויקת מהיצירה).');
    }

    const hasDeviceCue =
      trimmed.includes('מטאפורה') ||
      trimmed.includes('דימוי') ||
      trimmed.includes('סמל') ||
      trimmed.includes('מוטיב') ||
      trimmed.includes('אירוניה') ||
      trimmed.includes('ניגוד') ||
      trimmed.includes('אנלוגיה') ||
      trimmed.includes('חזרה') ||
      trimmed.includes('אמצעי') ||
      trimmed.includes('רמיזה');

    if (hasDeviceCue) {
      goodPoints.push('שילבת מושג או אמצעי ספרותי בניתוח — נקודה חשובה במפתח ההערכה.');
    } else {
      missingPoints.push('מומלץ לשלב לפחות אמצעי ספרותי אחד ולהסביר את תרומתו למשמעות.');
    }
  }

  if (question.solutionGuideSummary) {
    missingPoints.push(
      `השווה מול עיקרי הצעת הפתרון המצורפת (${question.solutionGuideSource || 'יואל גבע'}) ובדוק שכיסית את כל חלקי השאלה.`
    );
  }

  let estimatedScore = 0;
  if (wordCount > 0) {
    let ratio = 0.45;
    if (wordCount >= 140) ratio = 0.78;
    else if (wordCount >= 80) ratio = 0.68;
    else if (wordCount >= 40) ratio = 0.58;
    if (goodPoints.length >= 2) ratio = Math.min(0.85, ratio + 0.08);
    if (goodPoints.length >= 3) ratio = Math.min(0.9, ratio + 0.06);
    estimatedScore = Math.round(maxPoints * ratio * 2) / 2;
  }

  return {
    goodPoints,
    missingPoints,
    textGroundingTip: `כדי לבסס את התשובה על "${question.workLabel}", ציינו שני אירועים או פרטים קונקרטיים מן היצירה, הסבירו כיצד הם מוכיחים את הטענה שלכם, ואמתו כל ציטוט ישיר מול הטקסט המקורי.`,
    improvementSuggestion: question.hint
      ? `כיוון מרכזי לחיזוק התשובה: ${question.hint}`
      : 'נסחו משפט פתיחה שעונה ישירות על השאלה, הוסיפו פסקת ניתוח וביסוס לכל סעיף, וחתמו במשפט מסכם הקושר למשמעות היצירה.',
    estimatedScore,
    maxPoints,
    scoreBasis: isOfficialRubric
      ? 'הערכה מקומית (שירות ה-AI לא זמין כרגע) — בדקו מול המחוון המצורף'
      : 'ניקוד משוער בלבד במצב מקומי (אין מחוון רשמי של משרד החינוך)',
    source: 'local',
    aiModelAnswer:
      requestModelAnswer && !question.solutionGuideSummary
        ? undefined
        : undefined,
  };
}

export async function evaluateExamAnswer(
  options: EvaluateAnswerOptions
): Promise<ExamAnswerFeedback> {
  const { question, studentAnswer, isOfficialRubric = false, requestModelAnswer = false } = options;

  try {
    const res = await fetch('/api/exams/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionPrompt: question.prompt,
        workLabel: question.workLabel,
        maxPoints: question.points,
        studentAnswer,
        solutionGuideSummary: question.solutionGuideSummary || '',
        solutionGuideSource: question.solutionGuideSource || '',
        isOfficialRubric,
        requestModelAnswer,
      }),
    });

    if (!res.ok) {
      return buildLocalFallbackFeedback(options);
    }

    const data = (await res.json()) as Partial<ExamAnswerFeedback>;
    if (!Array.isArray(data.goodPoints) || !Array.isArray(data.missingPoints)) {
      return buildLocalFallbackFeedback(options);
    }

    return {
      goodPoints: data.goodPoints,
      missingPoints: data.missingPoints,
      textGroundingTip: data.textGroundingTip || '',
      improvementSuggestion: data.improvementSuggestion || '',
      estimatedScore: typeof data.estimatedScore === 'number' ? data.estimatedScore : 0,
      maxPoints: typeof data.maxPoints === 'number' ? data.maxPoints : question.points,
      scoreBasis:
        data.scoreBasis ||
        (isOfficialRubric
          ? 'הערכה על בסיס המחוון המצורף'
          : 'ניקוד משוער בלבד (אין מחוון רשמי של משרד החינוך)'),
      source: 'ai',
      aiModelAnswer: data.aiModelAnswer,
    };
  } catch {
    return buildLocalFallbackFeedback(options);
  }
}
