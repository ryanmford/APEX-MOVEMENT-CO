import type { GlobalModalType } from '../types';

export * from './tokens';
export * from './theme';
export * from './urls';
export * from './seo';
export * from './stats';

export const GLOBAL_MODAL_KEYS: readonly GlobalModalType[] = [
  'about',
  'inquiries',
  'privacy',
  'terms',
] as const;

export function isGlobalModalType(value: string | null | undefined): value is GlobalModalType {
  return Boolean(value && (GLOBAL_MODAL_KEYS as readonly string[]).includes(value));
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  return Boolean(conn?.saveData);
}

export function isSlowConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return (
    conn.effectiveType === 'slow-2g' ||
    conn.effectiveType === '2g' ||
    conn.effectiveType === '3g'
  );
}

export function scrollToTopSafe(): void {
  if (typeof window === 'undefined') return;
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

export function scrollIntoViewSafe(element: HTMLElement | null): void {
  if (!element) return;
  element.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}
