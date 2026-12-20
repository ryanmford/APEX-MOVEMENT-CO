import type { EcosystemAccent } from '../types';

/**
 * Single source of truth for APEX Ecosystem Tri-App Accent Mapping (APEX_ECOSYSTEM.md §3).
 */
export const ACCENT_HEX = {
  speed: '#f4792f',
  speedDark: '#f99b52',
  speedLight: '#d65317',
  skill: '#3b82f6',
  skillDark: '#60a5fa',
  skillLight: '#1d4ed8',
  free: '#a855f7',
  freeDark: '#c084fc',
  freeLight: '#7e22ce',
  coach: '#f59e0b',
  coachDark: '#fbbf24',
} as const;

export const ACCENT_LINE: Record<EcosystemAccent, string> = {
  neutral: 'bg-zinc-950 dark:bg-white',
  orange: 'bg-[#f4792f]',
  blue: 'bg-[#3b82f6]',
  violet: 'bg-[#a855f7]',
  amber: 'bg-amber-500',
};

export const ACCENT_TEXT: Record<EcosystemAccent, string> = {
  neutral: 'text-zinc-600 dark:text-zinc-400',
  orange: 'text-[#d65317] dark:text-[#f99b52]',
  blue: 'text-[#1d4ed8] dark:text-[#60a5fa]',
  violet: 'text-[#7e22ce] dark:text-[#c084fc]',
  amber: 'text-amber-700 dark:text-amber-400',
};

export const ACCENT_HOVER_BORDER: Record<EcosystemAccent, string> = {
  neutral: 'hover:border-zinc-400 dark:hover:border-white/25',
  orange: 'hover:border-[#f4792f]/50 dark:hover:border-[#f99b52]/50',
  blue: 'hover:border-[#3b82f6]/50 dark:hover:border-[#60a5fa]/50',
  violet: 'hover:border-[#a855f7]/50 dark:hover:border-[#c084fc]/50',
  amber: 'hover:border-amber-500/50 dark:hover:border-amber-400/50',
};
