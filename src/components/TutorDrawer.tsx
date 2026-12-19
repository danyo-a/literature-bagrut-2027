import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquareText,
  Send,
  X,
} from 'lucide-react';
import type { Work } from '../types/literature';
import { CATEGORY_LABELS } from '../types/literature';

export type TutorMode = 'general' | 'simple' | 'practice' | 'feedback' | 'hint' | 'study_plan';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'ai' | 'local';
}

interface TutorDrawerProps {
  open: boolean;
  onClose: () => void;
  activeWork: Work | null;
  pendingPrompt?: { text: string; mode: TutorMode; nonce: number } | null;
}

function buildLocalPracticeReply(
  userText: string,
  mode: TutorMode,
  work: Work | null
): string {
  const header =
    'מצב תרגול מקומי פעיל (אין חיבור פעיל לשירות ה-AI כרגע, לכן אינני ממציא ציטוטים).\n\n';

  if (work) {
    if (mode === 'simple') {
      return `${header}הסבר מרוכז על "${work.title}" (${work.author}):\n${work.summary}\n\nנושאים מרכזיים:\n${work.themes
        .slice(0, 3)
        .map((t) => `• ${t}`)
        .join('\n')}`;
    }
    if (mode === 'hint') {
      const hint =
        work.sampleQuestions[0]?.hint ||
        `התחילו מאחד הנושאים המרכזיים: ${work.themes[0] || 'הקונפליקט המרכזי'}.`;
      return `${header}רמז לפני פתרון עבור "${work.title}":\n${hint}\n\nכשתרצו, נסחו תשובה קצרה של 3–4 משפטים עם דוגמה ממשית מתוך האירועים ביצירה.`;
    }
    if (mode === 'practice') {
      const q =
        work.selfPracticeQuestions[0] ||
        work.sampleQuestions[0]?.question ||
        `מהו הרעיון המרכזי ב״${work.title}״ ואיזה אמצעי ספרותי מדגיש אותו?`;
      return `${header}שאלה פתוחה לתרגול על "${work.title}":\n${q}\n\nשלבו בתשובה: טענה ברורה + ראיה/אירוע מהטקסט + אמצעי ספרותי ומשמעותו.`;
    }
    return `${header}כדי לבדוק את התשובה שלך על "${work.title}" במצב מקומי, בדוק/י 4 נקודות:\n1. האם ציינת שם יצירה, מחבר וטענה ישירה לשאלה?\n2. האם הבאת ראיה מדויקת מהאירועים ביצירה (בלי לנחש ציטוטים)?\n3. האם הסברת אמצעי ספרותי (למשל: ${work.devices[0]?.name || 'סמל, ניגוד או מטאפורה'})?\n4. האם קישרת לרעיון המרכזי: "${work.themes[0] || 'המסר המרכזי'}"?\n\nהשאלה שלך נרשמה: "${userText.slice(0, 120)}"`;
  }

  if (mode === 'study_plan') {
    return `${header}הדרך המומלצת ללמוד לבגרות בספרות (8281 ו־8282, תשפ״ז):

1. סדר עדיפויות: הפעילו את המסנן "רק שאלות שמתאימות למיקוד שלי". ב־8281 בוחרים 3 מתוך 4 פרקים (ללא חזרה על אותה יצירה), וב־8282 שירה היא חובה (60%) ופרק בחירה אחד (40%).
2. שיטת 4 השלבים לכל יצירה:
• תמונה גדולה (10 דק׳): תקציר, דמויות, רעיונות וסיום.
• אמצעים ספרותיים בכרטיסיות (5 דק׳): לא רק הגדרה — מה התרומה למשמעות.
• שאלת בגרות אמיתית לפני הפתרון (15–20 דק׳).
• משוב ותיקון נקודה אחת לשיפור + סימון כ"נלמד" (5 דק׳).
3. תוכנית שבועית: ימים 1–3 סיפור קצר ודרמה/ספר קריאה • ימים 4–5 שירה מקובצי ה־PDF • יום 6 תרגול חולשות ומבחן • יום 7 סימולציה מלאה עם טיימר ב״פתרון שאלון מלא״.
4. כלל הזהב לתשובה: טענה ישירה + ראיה מהטקסט (לא סיכום עלילה) + אמצעי ספרותי ומשמעותו + סגירת מעגל לכל חלקי השאלה.`;
  }

  return `${header}טיפ לתרגול עצמי בבגרות בספרות (כלל 4 החלקים):\n• טענה ברורה שמגיבה למילת השאלה.\n• ראיה מבוססת מהיצירה (בלי סיכום עלילה ובלי המצאת ציטוטים).\n• אמצעי ספרותי + מה התרומה שלו למשמעות.\n• סגירת מעגל לשאלה כולה.\n\nבחרו יצירה מספריית היצירות כדי לקבל שאלה ממוקדת ורמזים, או לחצו על "איך ללמוד?" לתוכנית העבודה המלאה.`;
}

export function TutorDrawer({ open, onClose, activeWork, pendingPrompt }: TutorDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'שלום! אני המורה לספרות. אפשר לשאול אותי על כל יצירה, לבקש הסבר פשוט, לתרגל שאלה פתוחה, לקבל משוב מבוסס טקסט לפי כלל 4 החלקים — או לבנות יחד תוכנית למידה יומית לשאלונים 8281 ו־8282 (מיקוד תשפ״ז).',
      source: 'ai',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [localFallbackActive, setLocalFallbackActive] = useState(false);
  const lastNonceRef = useRef<number | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text: string, mode: TutorMode = 'general') => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          mode,
          history: messages
            .filter((m) => m.id !== 'welcome')
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
          workContext: activeWork
            ? {
                title: activeWork.title,
                author: activeWork.author,
                category: CATEGORY_LABELS[activeWork.category],
                exam: activeWork.exam,
                summary: activeWork.summary,
                themes: activeWork.themes,
                devices: activeWork.devices.map((d) => `${d.name}: ${d.meaning}`),
              }
            : null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.reply) {
        setLocalFallbackActive(true);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: buildLocalPracticeReply(trimmed, mode, activeWork),
            source: 'local',
          },
        ]);
        return;
      }

      setLocalFallbackActive(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          source: 'ai',
        },
      ]);
    } catch {
      setLocalFallbackActive(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: buildLocalPracticeReply(trimmed, mode, activeWork),
          source: 'local',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && pendingPrompt && pendingPrompt.nonce !== lastNonceRef.current) {
      lastNonceRef.current = pendingPrompt.nonce;
      void sendMessage(pendingPrompt.text, pendingPrompt.mode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingPrompt]);

  if (!open) return null;

  const quickActions: { label: string; text: string; mode: TutorMode }[] = [
    {
      label: 'הסבר פשוט',
      text: activeWork
        ? `הסבר לי בפשטות את היצירה "${activeWork.title}".`
        : 'הסבר בפשטות איך כותבים תשובה חזקה בבגרות בספרות.',
      mode: 'simple',
    },
    {
      label: 'שאלה פתוחה',
      text: activeWork
        ? `תן לי שאלה פתוחה לתרגול על "${activeWork.title}".`
        : 'תן לי שאלה פתוחה לתרגול על 1984 או חג מולד אחד.',
      mode: 'practice',
    },
    {
      label: 'רמז לפני פתרון',
      text: activeWork
        ? `תן לי רמז קצר לאחת השאלות המרכזיות על "${activeWork.title}".`
        : 'תן לי רמז לגבי הניתוח של דמות משנה מאירה (פויל).',
      mode: 'hint',
    },
    {
      label: 'איך ללמוד?',
      text: 'איך הכי מומלץ ללמוד לבגרות בספרות (8281 ו־8282, מיקוד תשפ״ז) ואיך כדאי לחלק את הזמן?',
      mode: 'study_plan',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-start" onClick={onClose}>
      <div className="fixed inset-0 bg-black/35 backdrop-blur-[2px]" />

      <aside
        className="relative z-10 w-full max-w-md bg-[#FAF7F2] h-full shadow-2xl border-l border-[#E6E0D6] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-[#E6E0D6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#F1EDF8] text-[#5B3FD9] flex items-center justify-center shrink-0">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#1E1B4B] truncate">המורה לספרות</h2>
              <p className="text-xs text-[#64748B] truncate">
                {activeWork ? `עוסק כרגע ב: ${activeWork.title}` : 'עזרה, תרגול ומשוב מבוסס טקסט'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור צ׳אט"
            className="w-9 h-9 rounded-xl border border-[#E6E0D6] hover:bg-[#FAF7F2] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Fallback Banner when AI unavailable */}
        {localFallbackActive && (
          <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              <strong>מצב תרגול מקומי:</strong> אין חיבור פעיל ל-AI כרגע, לכן מוצגות הנחיות מקומיות ללא המצאת ציטוטים.
            </span>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#5B3FD9] text-white'
                    : 'bg-white border border-[#E6E0D6] text-[#1E1B4B]'
                }`}
              >
                {msg.text}
                {msg.source === 'local' && (
                  <div className="mt-2 pt-2 border-t border-[#EFEAE2] text-[11px] text-[#B45309]">
                    הדרכה מקומית (ללא AI חיצוני)
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-end">
              <div className="bg-white border border-[#E6E0D6] rounded-2xl px-4 py-3 text-sm text-[#64748B] flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#5B3FD9]" />
                <span>בודק את הטקסט ומנסח תשובה...</span>
              </div>
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        {/* Quick Prompts & Composer */}
        <div className="p-4 bg-white border-t border-[#E6E0D6] space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {quickActions.map((qa) => (
              <button
                key={qa.label}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(qa.text, qa.mode)}
                className="px-3 py-1.5 rounded-xl bg-[#F1EDF8] hover:bg-[#E4DCF7] text-[#5B3FD9] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {qa.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input, 'general');
            }}
            className="flex items-end gap-2"
          >
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage(input, 'general');
                }
              }}
              placeholder="כתבו שאלה או הדביקו תשובה לקבלת משוב..."
              className="flex-1 resize-none px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] text-sm focus:outline-none focus:border-[#5B3FD9]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="שלח הודעה"
              className="w-11 h-11 rounded-xl bg-[#5B3FD9] hover:bg-[#4C32BC] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
