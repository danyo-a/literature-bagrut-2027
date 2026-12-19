import { BookOpen, Feather, Library, Theater } from 'lucide-react';
import type { WorkCategory } from '../types/literature';

export interface CategoryVisualTheme {
  label: string;
  gradient: string;
  softBg: string;
  borderHover: string;
  text: string;
  iconBg: string;
  dot: string;
  icon: typeof BookOpen;
}

export const CATEGORY_THEMES: Record<WorkCategory, CategoryVisualTheme> = {
  poetry: {
    label: 'שירה',
    gradient: 'from-[#5B3FD9] via-[#6D4FE0] to-[#4338CA]',
    softBg: 'bg-[#F2EEFD]',
    borderHover: 'hover:border-[#5B3FD9]/60',
    text: 'text-[#5B3FD9]',
    iconBg: 'bg-[#5B3FD9] text-white',
    dot: 'bg-[#5B3FD9]',
    icon: Feather,
  },
  'short-story': {
    label: 'סיפורים קצרים',
    gradient: 'from-[#2563EB] via-[#3B82F6] to-[#1D4ED8]',
    softBg: 'bg-[#ECF4FF]',
    borderHover: 'hover:border-[#2563EB]/60',
    text: 'text-[#2563EB]',
    iconBg: 'bg-[#2563EB] text-white',
    dot: 'bg-[#2563EB]',
    icon: BookOpen,
  },
  drama: {
    label: 'דרמה',
    gradient: 'from-[#0F766E] via-[#0D9488] to-[#115E59]',
    softBg: 'bg-[#EAF8F6]',
    borderHover: 'hover:border-[#0F766E]/60',
    text: 'text-[#0F766E]',
    iconBg: 'bg-[#0F766E] text-white',
    dot: 'bg-[#0F766E]',
    icon: Theater,
  },
  novel: {
    label: 'רומנים ונובלות',
    gradient: 'from-[#7E22CE] via-[#9333EA] to-[#581C87]',
    softBg: 'bg-[#F7EFFE]',
    borderHover: 'hover:border-[#7E22CE]/60',
    text: 'text-[#7E22CE]',
    iconBg: 'bg-[#7E22CE] text-white',
    dot: 'bg-[#7E22CE]',
    icon: Library,
  },
};

export function formatExamCode(exam: '8281' | '8282' | 'both'): string {
  if (exam === 'both') return '8281 · 8282';
  return `שאלון ${exam}`;
}
