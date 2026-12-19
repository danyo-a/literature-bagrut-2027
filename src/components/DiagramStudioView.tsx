import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Palette,
  RotateCcw,
  Sparkles,
  Type,
} from 'lucide-react';
import { LAYERED_DIAGRAMS } from '../data/layeredDiagrams';

interface LayerInfo {
  id: string;
  name: string;
  visible: boolean;
}

interface TextNodeInfo {
  index: number;
  text: string;
}

export function DiagramStudioView() {
  const [selectedId, setSelectedId] = useState(LAYERED_DIAGRAMS[0].id);
  const [svgMarkup, setSvgMarkup] = useState(() =>
    DOMPurify.sanitize(LAYERED_DIAGRAMS[0].svg, { USE_PROFILES: { svg: true } })
  );
  const [layers, setLayers] = useState<LayerInfo[]>([]);
  const [textItems, setTextItems] = useState<TextNodeInfo[]>([]);
  const [accentColor, setAccentColor] = useState('#5B3FD9');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const canvasRef = useRef<HTMLDivElement | null>(null);

  const activeTemplate = useMemo(
    () => LAYERED_DIAGRAMS.find((t) => t.id === selectedId) || LAYERED_DIAGRAMS[0],
    [selectedId]
  );

  // Sync layer & text metadata from sanitized SVG DOM
  const parseSvgMetadata = useCallback((rawSvg: string) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return;

    const groups = Array.from(svgEl.children).filter(
      (el) => el.tagName.toLowerCase() === 'g'
    );
    const parsedLayers: LayerInfo[] = groups.map((g, i) => ({
      id: g.getAttribute('id') || `layer-${i}`,
      name: g.getAttribute('data-layer-name') || g.getAttribute('id') || `שכבה ${i + 1}`,
      visible: g.getAttribute('display') !== 'none',
    }));
    setLayers(parsedLayers);

    const texts = Array.from(svgEl.querySelectorAll('text')).map((t, i) => ({
      index: i,
      text: t.textContent || '',
    }));
    setTextItems(texts);
  }, []);

  useEffect(() => {
    parseSvgMetadata(svgMarkup);
  }, [svgMarkup, parseSvgMetadata]);

  const mutateSvg = (mutator: (svgEl: SVGSVGElement) => void) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return;
    mutator(svgEl);
    const serialized = new XMLSerializer().serializeToString(svgEl);
    const sanitized = DOMPurify.sanitize(serialized, { USE_PROFILES: { svg: true } });
    setSvgMarkup(sanitized);
  };

  const loadTemplate = (id: string) => {
    const found = LAYERED_DIAGRAMS.find((t) => t.id === id);
    if (!found) return;
    setSelectedId(id);
    setAiError('');
    setSvgMarkup(DOMPurify.sanitize(found.svg, { USE_PROFILES: { svg: true } }));
  };

  const toggleLayerVisibility = (layerIndex: number) => {
    mutateSvg((svgEl) => {
      const groups = Array.from(svgEl.children).filter(
        (el) => el.tagName.toLowerCase() === 'g'
      );
      const target = groups[layerIndex];
      if (!target) return;
      const isHidden = target.getAttribute('display') === 'none';
      if (isHidden) {
        target.removeAttribute('display');
      } else {
        target.setAttribute('display', 'none');
      }
    });
  };

  const moveLayer = (layerIndex: number, direction: -1 | 1) => {
    mutateSvg((svgEl) => {
      const groups = Array.from(svgEl.children).filter(
        (el) => el.tagName.toLowerCase() === 'g'
      );
      const targetIdx = layerIndex + direction;
      if (targetIdx < 0 || targetIdx >= groups.length) return;
      const current = groups[layerIndex];
      const neighbor = groups[targetIdx];
      if (direction === -1) {
        svgEl.insertBefore(current, neighbor);
      } else {
        svgEl.insertBefore(neighbor, current);
      }
    });
  };

  const updateTextLabel = (textIndex: number, newValue: string) => {
    mutateSvg((svgEl) => {
      const texts = Array.from(svgEl.querySelectorAll('text'));
      if (texts[textIndex]) {
        texts[textIndex].textContent = newValue;
      }
    });
  };

  const applyAccentRestyle = (newColor: string) => {
    setAccentColor(newColor);
    mutateSvg((svgEl) => {
      const elements = Array.from(svgEl.querySelectorAll('*'));
      elements.forEach((el) => {
        const stroke = el.getAttribute('stroke');
        const fill = el.getAttribute('fill');
        if (stroke && ['#5B3FD9', '#2563EB', '#047857', '#B45309', '#9333EA'].includes(stroke.toUpperCase())) {
          el.setAttribute('stroke', newColor);
        }
        if (fill && ['#5B3FD9', '#2563EB', '#047857', '#B45309', '#9333EA'].includes(fill.toUpperCase())) {
          el.setAttribute('fill', newColor);
        }
      });
    });
  };

  const exportSvg = () => {
    const clean = DOMPurify.sanitize(svgMarkup, { USE_PROFILES: { svg: true } });
    const blob = new Blob([clean], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTemplate.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateAiDiagram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/diagrams/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.svg) {
        setAiError(
          data?.message ||
            'יצירת תרשים AI דורשת מפתח בתשלום ל-Nano Banana 3. בינתיים אפשר לערוך ולהוריד את התרשימים המוכנים.'
        );
        return;
      }
      const sanitized = DOMPurify.sanitize(data.svg, { USE_PROFILES: { svg: true } });
      setSvgMarkup(sanitized);
    } catch {
      setAiError('שגיאת חיבור לשרת. נסו שוב מאוחר יותר או ערכו את התרשימים המוכנים.');
    } finally {
      setAiLoading(false);
    }
  };

  const paletteSwatches = [
    { label: 'סגול', hex: '#5B3FD9' },
    { label: 'כחול', hex: '#2563EB' },
    { label: 'ירוק אזמרגד', hex: '#047857' },
    { label: 'ענבר', hex: '#B45309' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 animate-soft-fade">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1E1B4B]">
            סדנת תרשימי שכבות אינטראקטיביים
          </h1>
          <p className="text-sm sm:text-base text-[#64748B]">
            כבו או סדרו שכבות, ערכו כותרות בעברית בזמן אמת, שנו צבעים והורידו קובץ SVG לסיכומים שלכם.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadTemplate(selectedId)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E0D6] hover:bg-[#FAF7F2] text-sm font-medium text-[#475569] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>אפס תרשים</span>
          </button>
          <button
            type="button"
            onClick={exportSvg}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#5B3FD9] hover:bg-[#4C32BC] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>הורד SVG</span>
          </button>
        </div>
      </div>

      {/* Template Switcher */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {LAYERED_DIAGRAMS.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => loadTemplate(tpl.id)}
            className={`p-4 rounded-2xl border text-right transition-colors cursor-pointer ${
              selectedId === tpl.id
                ? 'bg-[#F1EDF8] border-[#5B3FD9] text-[#1E1B4B]'
                : 'bg-white border-[#E6E0D6] hover:border-[#5B3FD9]/40 text-[#475569]'
            }`}
          >
            <div className="text-xs font-semibold text-[#5B3FD9]">{tpl.examLabel}</div>
            <div className="font-bold text-sm text-[#1E1B4B] mt-1">{tpl.title}</div>
          </button>
        ))}
      </div>

      {/* Two-Zone Studio Layout */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Main Interactive SVG Canvas */}
        <div className="lg:col-span-8 space-y-4">
          <div
            ref={canvasRef}
            className="bg-white border border-[#E6E0D6] rounded-3xl p-4 sm:p-6 overflow-x-auto flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-w-full"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(svgMarkup, { USE_PROFILES: { svg: true } }),
            }}
          />

          {/* AI Custom Layered SVG Bar */}
          <form
            onSubmit={handleGenerateAiDiagram}
            className="bg-white border border-[#E6E0D6] rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
              <Sparkles className="w-4 h-4 text-[#5B3FD9]" />
              <span>יצירת תרשים שכבות חדש עם AI (Nano Banana 3)</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="תארו מפת מושגים, למשל: יחסי דמויות בחג מולד אחד..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E6E0D6] text-sm focus:outline-none focus:border-[#5B3FD9]"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E1B4B] hover:bg-[#2E2A6B] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>{aiLoading ? 'יוצר שכבות...' : 'צור תרשים'}</span>
              </button>
            </div>
            {aiError && (
              <p className="text-xs text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3">
                {aiError}
              </p>
            )}
          </form>
        </div>

        {/* Control Deck */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Layers Panel */}
          <section className="bg-white border border-[#E6E0D6] rounded-3xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#1E1B4B]">שכבות ({layers.length})</h2>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {layers.map((layer, idx) => (
                <div
                  key={`${layer.id}-${idx}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#EFEAE2]"
                >
                  <button
                    type="button"
                    onClick={() => toggleLayerVisibility(idx)}
                    className="flex items-center gap-2 text-xs font-medium text-[#1E1B4B] truncate cursor-pointer flex-1 text-right"
                  >
                    {layer.visible ? (
                      <Eye className="w-4 h-4 text-[#5B3FD9] shrink-0" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-[#94A3B8] shrink-0" />
                    )}
                    <span className={layer.visible ? 'truncate' : 'truncate text-[#94A3B8] line-through'}>
                      {layer.name}
                    </span>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveLayer(idx, -1)}
                      disabled={idx === 0}
                      aria-label="הזז שכבה למטה בסדר"
                      className="p-1 rounded-lg hover:bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLayer(idx, 1)}
                      disabled={idx === layers.length - 1}
                      aria-label="הזז שכבה למעלה בסדר"
                      className="p-1 rounded-lg hover:bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Color Restyling */}
          <section className="bg-white border border-[#E6E0D6] rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
              <Palette className="w-4 h-4 text-[#5B3FD9]" />
              <span>צבע הדגשה ראשי</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {paletteSwatches.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => applyAccentRestyle(sw.hex)}
                  aria-label={`צבע ${sw.label}`}
                  className={`w-9 h-9 rounded-xl border-2 transition-transform cursor-pointer ${
                    accentColor === sw.hex ? 'border-[#1E1B4B] scale-105' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>
          </section>

          {/* Live Text Editing */}
          <section className="bg-white border border-[#E6E0D6] rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
              <Type className="w-4 h-4 text-[#2563EB]" />
              <span>עריכת טקסט חי</span>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pl-1">
              {textItems.map((item) => (
                <input
                  key={item.index}
                  type="text"
                  value={item.text}
                  onChange={(e) => updateTextLabel(item.index, e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E6E0D6] text-xs text-[#1E1B4B] focus:outline-none focus:border-[#5B3FD9]"
                />
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
