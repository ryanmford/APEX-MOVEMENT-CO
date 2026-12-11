import { useEffect, useId, useRef } from 'react';
import type React from 'react';

/**
 * Global LIFO modal stack so only the top-most open modal/drawer handles Escape
 * and document.body scroll locking is reference-counted without race conditions.
 */
const modalStack: string[] = [];
let savedBodyOverflow: string | null = null;

function pushModal(id: string) {
  const existingIdx = modalStack.indexOf(id);
  if (existingIdx !== -1) modalStack.splice(existingIdx, 1);
  if (modalStack.length === 0 && typeof document !== 'undefined') {
    const scrollbarWidth = Math.max(
      0,
      window.innerWidth - document.documentElement.clientWidth,
    );
    savedBodyOverflow = document.body.style.overflow;
    if (scrollbarWidth > 0) {
      document.documentElement.style.setProperty('--hq-scrollbar-comp', `${scrollbarWidth}px`);
    }
    document.body.style.overflow = 'hidden';
  }
  modalStack.push(id);
}

function popModal(id: string) {
  const idx = modalStack.indexOf(id);
  if (idx !== -1) modalStack.splice(idx, 1);
  if (modalStack.length === 0 && typeof document !== 'undefined') {
    document.body.style.overflow = savedBodyOverflow ?? '';
    document.documentElement.style.removeProperty('--hq-scrollbar-comp');
    savedBodyOverflow = null;
  }
}

function isTopModal(id: string): boolean {
  return modalStack.length > 0 && modalStack[modalStack.length - 1] === id;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isElementVisible(el: HTMLElement): boolean {
  if (el.getClientRects().length === 0) return false;
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const style = window.getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') return false;
  }
  return true;
}

export function buildOverlayHistoryState(
  rawState: unknown,
  patch: Record<string, unknown>,
): Record<string, unknown> {
  const next =
    rawState && typeof rawState === 'object' ? { ...(rawState as Record<string, unknown>) } : {};
  // Strip React Router's location key so temporary overlay history slots never impersonate a router entry
  delete next.key;
  return { ...next, ...patch };
}

export function useModalBehavior(
  isOpen: boolean,
  onClose: () => void,
  containerRef?: React.RefObject<HTMLElement | null>,
  options?: { preventDismiss?: boolean; onPreventedDismiss?: () => void },
) {
  const id = useId();
  const onCloseRef = useRef(onClose);
  const preventDismissRef = useRef(Boolean(options?.preventDismiss));
  const onPreventedDismissRef = useRef(options?.onPreventedDismiss);
  useEffect(() => {
    onCloseRef.current = onClose;
    preventDismissRef.current = Boolean(options?.preventDismiss);
    onPreventedDismissRef.current = options?.onPreventedDismiss;
  }, [onClose, options?.onPreventedDismiss, options?.preventDismiss]);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused =
      typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;

    pushModal(id);

    const focusTimer = window.setTimeout(() => {
      const container = containerRef?.current;
      if (!container) return;
      if (!container.contains(document.activeElement)) {
        const firstFocusable = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).find(isElementVisible);
        if (firstFocusable) {
          firstFocusable.focus({ preventScroll: true });
        } else {
          container.focus({ preventScroll: true });
        }
      }
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isTopModal(id)) return;
      if (e.key === 'Escape') {
        if (e.defaultPrevented) return;
        if (preventDismissRef.current) {
          e.preventDefault();
          onPreventedDismissRef.current?.();
          return;
        }
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && containerRef?.current) {
        const focusables = Array.from(
          containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter(isElementVisible);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !containerRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !containerRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      popModal(id);
      if (previouslyFocused && typeof previouslyFocused.focus === 'function' && previouslyFocused.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [isOpen, id, containerRef]);
}
