import type { LayeredDiagramTemplate } from '../types/literature';

export const LAYERED_DIAGRAMS: LayeredDiagramTemplate[] = [
  {
    id: 'diagram-antigone',
    title: 'הקונפליקט הטראגי באנטיגונה',
    subtitle: 'חוקי האלים מול חוק המדינה · דמויות מאירות והכרעה טראגית',
    examLabel: 'שאלון 8281 · נושא ג׳',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460" width="800" height="460" direction="rtl">
  <g id="layer-bg" data-layer-name="רקע ומסגרת">
    <rect x="0" y="0" width="800" height="460" rx="20" fill="#FAF7F2"/>
    <circle cx="130" cy="110" r="90" fill="#EDE9FE" opacity="0.65"/>
    <circle cx="670" cy="360" r="110" fill="#DBEAFE" opacity="0.6"/>
  </g>
  <g id="layer-title" data-layer-name="כותרת ראשית">
    <text x="400" y="54" text-anchor="middle" font-family="Heebo, sans-serif" font-size="24" font-weight="700" fill="#1E1B4B">הקונפליקט המרכזי באנטיגונה — סופוקלס</text>
    <text x="400" y="82" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#64748B">התנגשות בין שני ערכים בלתי ניתנים לפשרה</text>
  </g>
  <g id="layer-antigone" data-layer-name="עמדת אנטיגונה (משפחה ואלים)">
    <rect x="440" y="130" width="300" height="175" rx="18" fill="#FFFFFF" stroke="#5B3FD9" stroke-width="2"/>
    <text x="590" y="172" text-anchor="middle" font-family="Heebo, sans-serif" font-size="20" font-weight="700" fill="#5B3FD9">אנטיגונה</text>
    <text x="590" y="206" text-anchor="middle" font-family="Heebo, sans-serif" font-size="15" fill="#1E1B4B">חוקי האלים והמוסר הנצחי</text>
    <text x="590" y="236" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#475569">חובת הקבורה והנאמנות לאח</text>
    <text x="590" y="266" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#64748B">דמות מאירה: איסמנה (זהירות וכניעה)</text>
  </g>
  <g id="layer-creon" data-layer-name="עמדת קראון (חוק ומדינה)">
    <rect x="60" y="130" width="300" height="175" rx="18" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
    <text x="210" y="172" text-anchor="middle" font-family="Heebo, sans-serif" font-size="20" font-weight="700" fill="#2563EB">קראון</text>
    <text x="210" y="206" text-anchor="middle" font-family="Heebo, sans-serif" font-size="15" fill="#1E1B4B">חוק המדינה והסדר הציבורי</text>
    <text x="210" y="236" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#475569">שמירה על סמכות השלטון והרתעה</text>
    <text x="210" y="266" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#64748B">גורם מדרבן: היימון וטירסיאס</text>
  </g>
  <g id="layer-clash" data-layer-name="צומת ההתנגשות">
    <line x1="360" y1="217" x2="440" y2="217" stroke="#1E1B4B" stroke-width="2" stroke-dasharray="6 5"/>
    <circle cx="400" cy="217" r="28" fill="#1E1B4B"/>
    <text x="400" y="223" text-anchor="middle" font-family="Heebo, sans-serif" font-size="16" font-weight="700" fill="#FFFFFF">מול</text>
  </g>
  <g id="layer-outcome" data-layer-name="היבריס וקתרזיס (סיום)">
    <rect x="130" y="340" width="540" height="86" rx="16" fill="#EDE9FE" stroke="#C4B5FD" stroke-width="1.5"/>
    <text x="400" y="376" text-anchor="middle" font-family="Heebo, sans-serif" font-size="17" font-weight="700" fill="#1E1B4B">תוצאה טראגית: היבריס → אובדן → אננגנוריזיס וקתרזיס</text>
    <text x="400" y="404" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#334155">העקשנות של שני הצדדים מובילה למות אנטיגונה, היימון ואורידיקה</text>
  </g>
</svg>`,
  },
  {
    id: 'diagram-8282-rupture',
    title: 'בין שבר לאיחוי — שאלון 8282',
    subtitle: 'מפת ציר השירה הישראלית במחצית השנייה של המאה ה-20',
    examLabel: 'שאלון 8282 · פרק א׳',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460" width="800" height="460" direction="rtl">
  <g id="layer-bg" data-layer-name="רקע ועננים רכים">
    <rect x="0" y="0" width="800" height="460" rx="20" fill="#FAF7F2"/>
    <path d="M0 370 Q200 320 400 365 T800 340 L800 460 L0 460 Z" fill="#EDE9FE" opacity="0.65"/>
  </g>
  <g id="layer-header" data-layer-name="כותרת הציר">
    <text x="400" y="56" text-anchor="middle" font-family="Heebo, sans-serif" font-size="24" font-weight="700" fill="#1E1B4B">החברה הישראלית — בין שבר לאיחוי</text>
    <text x="400" y="84" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#64748B">ציר רעיוני לפרק החובה בשאלון 8282 (2×30 = 60 נקודות)</text>
  </g>
  <g id="layer-rupture" data-layer-name="צד השבר (קונפליקט ומתח)">
    <rect x="445" y="135" width="295" height="190" rx="18" fill="#FFFFFF" stroke="#5B3FD9" stroke-width="2"/>
    <text x="592" y="176" text-anchor="middle" font-family="Heebo, sans-serif" font-size="20" font-weight="700" fill="#5B3FD9">שבר ומתח</text>
    <text x="592" y="210" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#1E1B4B">הגירה, עקירה והתנגשות תרבותית</text>
    <text x="592" y="238" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#475569">פערים חברתיים, מעמד ומגדר</text>
    <text x="592" y="268" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#64748B">למשל: נערה מן הקטמונים · והגירת הורי</text>
  </g>
  <g id="layer-healing" data-layer-name="צד האיחוי (זיכרון ותיקון)">
    <rect x="60" y="135" width="295" height="190" rx="18" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
    <text x="207" y="176" text-anchor="middle" font-family="Heebo, sans-serif" font-size="20" font-weight="700" fill="#2563EB">איחוי ותיקון</text>
    <text x="207" y="210" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#1E1B4B">שימור שורשים, ריחות ומסורת</text>
    <text x="207" y="238" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#475569">שפה פואטית שנותנת קול ומקום</text>
    <text x="207" y="268" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#64748B">למשל: תיקון הריחות · נעילה</text>
  </g>
  <g id="layer-bridge" data-layer-name="גשר הזיכרון והזהות">
    <path d="M355 230 Q400 190 445 230" fill="none" stroke="#1E1B4B" stroke-width="2.5"/>
    <circle cx="400" cy="212" r="24" fill="#5B3FD9"/>
    <text x="400" y="218" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" font-weight="700" fill="#FFFFFF">קול</text>
  </g>
  <g id="layer-tip" data-layer-name="טיפ לכתיבה בבגרות">
    <rect x="115" y="362" width="570" height="66" rx="14" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <text x="400" y="401" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" font-weight="600" fill="#1E1B4B">טיפ לבגרות: בכל תשובה קשרו אמצעי ספרותי (ריח, דימוי, פסיחה) למעבר משבר לאיחוי</text>
  </g>
</svg>`,
  },
  {
    id: 'diagram-1984',
    title: 'מנגנוני השליטה ברומן 1984',
    subtitle: 'כיצד המשטר הטוטליטרי מעצב תודעה, שפה וזיכרון',
    examLabel: 'שאלון 8281 · מיקוד חובה',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460" width="800" height="460" direction="rtl">
  <g id="layer-bg" data-layer-name="רקע">
    <rect x="0" y="0" width="800" height="460" rx="20" fill="#FAF7F2"/>
    <rect x="30" y="30" width="740" height="400" rx="16" fill="#FFFFFF" opacity="0.65" stroke="#E6E0D6"/>
  </g>
  <g id="layer-center" data-layer-name="ליבת השלטון (האח הגדול)">
    <circle cx="400" cy="235" r="78" fill="#1E1B4B"/>
    <text x="400" y="228" text-anchor="middle" font-family="Heebo, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">האח הגדול</text>
    <text x="400" y="255" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#CBD5E1">שליטה מוחלטת</text>
  </g>
  <g id="layer-newspeak" data-layer-name="שיחדש (צמצום שפה)">
    <rect x="520" y="95" width="210" height="90" rx="14" fill="#EDE9FE" stroke="#5B3FD9" stroke-width="1.5"/>
    <text x="625" y="132" text-anchor="middle" font-family="Heebo, sans-serif" font-size="17" font-weight="700" fill="#5B3FD9">שיחדש</text>
    <text x="625" y="160" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#1E1B4B">ביטול מילים למניעת מחשבה</text>
  </g>
  <g id="layer-surveillance" data-layer-name="טלמסך ופיקוח">
    <rect x="70" y="95" width="210" height="90" rx="14" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.5"/>
    <text x="175" y="132" text-anchor="middle" font-family="Heebo, sans-serif" font-size="17" font-weight="700" fill="#2563EB">טלמסך</text>
    <text x="175" y="160" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#1E1B4B">פחד מתמיד וחוסר פרטיות</text>
  </g>
  <g id="layer-history" data-layer-name="שכתוב ההיסטוריה">
    <rect x="520" y="295" width="210" height="90" rx="14" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.5"/>
    <text x="625" y="332" text-anchor="middle" font-family="Heebo, sans-serif" font-size="17" font-weight="700" fill="#2563EB">שכתוב העבר</text>
    <text x="625" y="360" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#1E1B4B">משרד האמת וזיכרון גמיש</text>
  </g>
  <g id="layer-doublethink" data-layer-name="חושב-כפול">
    <rect x="70" y="295" width="210" height="90" rx="14" fill="#EDE9FE" stroke="#5B3FD9" stroke-width="1.5"/>
    <text x="175" y="332" text-anchor="middle" font-family="Heebo, sans-serif" font-size="17" font-weight="700" fill="#5B3FD9">חושב-כפול</text>
    <text x="175" y="360" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#1E1B4B">קבלה בו-זמנית של שתי סתירות</text>
  </g>
  <g id="layer-connectors" data-layer-name="קווי חיבור">
    <line x1="280" y1="165" x2="340" y2="195" stroke="#64748B" stroke-width="2" stroke-dasharray="4 4"/>
    <line x1="520" y1="165" x2="460" y2="195" stroke="#64748B" stroke-width="2" stroke-dasharray="4 4"/>
    <line x1="280" y1="315" x2="340" y2="275" stroke="#64748B" stroke-width="2" stroke-dasharray="4 4"/>
    <line x1="520" y1="315" x2="460" y2="275" stroke="#64748B" stroke-width="2" stroke-dasharray="4 4"/>
  </g>
  <g id="layer-title" data-layer-name="כותרת">
    <text x="400" y="64" text-anchor="middle" font-family="Heebo, sans-serif" font-size="22" font-weight="700" fill="#1E1B4B">מנגנוני השליטה והתודעה ברומן 1984</text>
  </g>
</svg>`,
  },
  {
    id: 'diagram-answer-structure',
    title: 'נוסחת תשובת בגרות מנצחת',
    subtitle: 'מבנה קבוע ל-4 שלבים בכל שאלה פתוחה בספרות',
    examLabel: 'שיטות למידה · כל השאלונים',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" width="800" height="420" direction="rtl">
  <g id="layer-bg" data-layer-name="רקע">
    <rect x="0" y="0" width="800" height="420" rx="20" fill="#FAF7F2"/>
  </g>
  <g id="layer-title" data-layer-name="כותרת">
    <text x="400" y="58" text-anchor="middle" font-family="Heebo, sans-serif" font-size="24" font-weight="700" fill="#1E1B4B">מבנה תשובה מבוססת טקסט בבגרות בספרות</text>
  </g>
  <g id="layer-step1" data-layer-name="שלב 1 — טענה ברורה">
    <rect x="595" y="120" width="165" height="190" rx="16" fill="#FFFFFF" stroke="#5B3FD9" stroke-width="2"/>
    <text x="677" y="160" text-anchor="middle" font-family="Heebo, sans-serif" font-size="26" font-weight="700" fill="#5B3FD9">1</text>
    <text x="677" y="196" text-anchor="middle" font-family="Heebo, sans-serif" font-size="17" font-weight="700" fill="#1E1B4B">פתיחה וטענה</text>
    <text x="677" y="232" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#475569">שם היצירה, המחבר</text>
    <text x="677" y="254" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#475569">ותשובה ישירה לשאלה</text>
  </g>
  <g id="layer-step2" data-layer-name="שלב 2 — ביסוס מהטקסט">
    <rect x="410" y="120" width="165" height="190" rx="16" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
    <text x="492" y="160" text-anchor="middle" font-family="Heebo, sans-serif" font-size="26" font-weight="700" fill="#2563EB">2</text>
    <text x="492" y="196" text-anchor="middle" font-family="Heebo, sans-serif" font-size="17" font-weight="700" fill="#1E1B4B">ראיה ודוגמה</text>
    <text x="492" y="232" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#475569">אירוע, תיאור או</text>
    <text x="492" y="254" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#475569">ביטוי מדויק מהיצירה</text>
  </g>
  <g id="layer-step3" data-layer-name="שלב 3 — אמצעי ספרותי">
    <rect x="225" y="120" width="165" height="190" rx="16" fill="#FFFFFF" stroke="#5B3FD9" stroke-width="2"/>
    <text x="307" y="160" text-anchor="middle" font-family="Heebo, sans-serif" font-size="26" font-weight="700" fill="#5B3FD9">3</text>
    <text x="307" y="196" text-anchor="middle" font-family="Heebo, sans-serif" font-size="17" font-weight="700" fill="#1E1B4B">אמצעי ותפקוד</text>
    <text x="307" y="232" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#475569">זיהוי אמצעי עיצוב</text>
    <text x="307" y="254" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#475569">ומה הוא מוסיף למשמעות</text>
  </g>
  <g id="layer-step4" data-layer-name="שלב 4 — סיכום ומסר">
    <rect x="40" y="120" width="165" height="190" rx="16" fill="#EDE9FE" stroke="#5B3FD9" stroke-width="2"/>
    <text x="122" y="160" text-anchor="middle" font-family="Heebo, sans-serif" font-size="26" font-weight="700" fill="#1E1B4B">4</text>
    <text x="122" y="196" text-anchor="middle" font-family="Heebo, sans-serif" font-size="17" font-weight="700" fill="#1E1B4B">משמעות וסיכום</text>
    <text x="122" y="232" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#334155">קישור לרעיון המרכזי</text>
    <text x="122" y="254" text-anchor="middle" font-family="Heebo, sans-serif" font-size="13" fill="#334155">ולסיום היצירה</text>
  </g>
  <g id="layer-footer" data-layer-name="תזכורת">
    <text x="400" y="366" text-anchor="middle" font-family="Heebo, sans-serif" font-size="14" fill="#64748B">אל תספרו רק מה קרה — הסבירו תמיד "מדוע" ו"כיצד" האמצעים מעצבים את החוויה</text>
  </g>
</svg>`,
  },
];
