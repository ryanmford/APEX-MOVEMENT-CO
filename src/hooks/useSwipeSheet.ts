import { useCallback, useEffect, useRef } from 'react';
import type React from 'react';
import { prefersReducedMotion } from '../lib/apex-utils';

export interface UseSwipeSheetOptions {
  enabled: boolean;
  panelRef: React.RefObject<HTMLElement | null>;
  backdropRef?: React.RefObject<HTMLElement | null>;
  scrollRef?: React.RefObject<HTMLElement | null>;
  onDismiss: () => void;
  dismissDistancePx?: number;
  dismissVelocityPxPerMs?: number;
  maxWidthPx?: number;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  lastY: number;
  lastTime: number;
  velocityY: number;
  engaged: boolean;
  cancelled: boolean;
  startedOnHandle: boolean;
}

const SLOP_PX = 6;
const INTERACTIVE_SELECTOR =
  "a, button, input, select, textarea, summary, pre, code, [data-no-swipe], [role='button'], [role='link'], [contenteditable='true']";

function isInsideNestedActiveScroller(
  target: HTMLElement | null,
  scrollEl: HTMLElement | null,
  panelEl: HTMLElement | null,
): boolean {
  if (typeof window === 'undefined' || !target) return false;
  let node: HTMLElement | null = target;
  while (node && node !== scrollEl && node !== panelEl) {
    const hasXRoom = node.scrollWidth > node.clientWidth + 1;
    const hasScrolledY = node.scrollHeight > node.clientHeight + 1 && node.scrollTop > 2;
    if (hasXRoom || hasScrolledY) {
      const style = window.getComputedStyle(node);
      if (hasXRoom && (style.overflowX === 'auto' || style.overflowX === 'scroll')) {
        return true;
      }
      if (hasScrolledY && (style.overflowY === 'auto' || style.overflowY === 'scroll')) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * Zero-re-render Pointer-Events swipe-down dismissal for mobile bottom sheets.
 * Mutates panel transform and backdrop opacity directly on the compositor,
 * respecting nested scroll containers (`scrollTop <= 2`) and `prefers-reduced-motion`.
 */
export function useSwipeSheet({
  enabled,
  panelRef,
  backdropRef,
  scrollRef,
  onDismiss,
  dismissDistancePx = 96,
  dismissVelocityPxPerMs = 0.5,
  maxWidthPx = 640,
}: UseSwipeSheetOptions) {
  const dragRef = useRef<DragState | null>(null);
  const dismissTimerRef = useRef<number | null>(null);
  const snapBackTimerRef = useRef<number | null>(null);

  const clearSnapBackTimer = useCallback(() => {
    if (snapBackTimerRef.current !== null) {
      window.clearTimeout(snapBackTimerRef.current);
      snapBackTimerRef.current = null;
    }
  }, []);

  const clearInlineStyles = useCallback(() => {
    const panel = panelRef.current;
    if (panel) {
      panel.style.transition = '';
      panel.style.transform = '';
      panel.style.willChange = '';
    }
    if (backdropRef) {
      const backdrop = backdropRef.current;
      if (backdrop) {
        backdrop.style.transition = '';
        backdrop.style.opacity = '';
      }
    }
  }, [backdropRef, panelRef]);

  useEffect(() => {
    if (!enabled) {
      dragRef.current = null;
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;
      }
      clearSnapBackTimer();
      clearInlineStyles();
      return;
    }

    const handleResize = () => {
      if (typeof window !== 'undefined' && window.innerWidth >= maxWidthPx) {
        dragRef.current = null;
        clearSnapBackTimer();
        clearInlineStyles();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;
      }
      clearSnapBackTimer();
      dragRef.current = null;
      clearInlineStyles();
    };
  }, [clearInlineStyles, clearSnapBackTimer, enabled, maxWidthPx]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || e.button > 0 || dismissTimerRef.current !== null) return;
      if (e.pointerType === 'mouse' || !e.isPrimary) return;
      if (typeof window !== 'undefined' && window.innerWidth >= maxWidthPx) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest(INTERACTIVE_SELECTOR)) return;
      const startedOnHandle = Boolean(target?.closest('[data-swipe-handle="true"]'));

      const scrollEl = scrollRef ? scrollRef.current : null;
      if (!startedOnHandle && scrollEl && scrollEl.scrollTop > 2) return;
      if (!startedOnHandle && isInsideNestedActiveScroller(target, scrollEl, panelRef.current)) {
        return;
      }

      clearSnapBackTimer();

      const now = performance.now();
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastY: e.clientY,
        lastTime: now,
        velocityY: 0,
        engaged: false,
        cancelled: false,
        startedOnHandle,
      };
    },
    [clearSnapBackTimer, enabled, maxWidthPx, panelRef, scrollRef],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const state = dragRef.current;
      if (!state || state.pointerId !== e.pointerId || state.cancelled) return;

      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;

      if (!state.engaged) {
        if (Math.abs(dx) < SLOP_PX && Math.abs(dy) < SLOP_PX) return;
        if (dy <= 0 || Math.abs(dx) > Math.abs(dy) * 1.15) {
          state.cancelled = true;
          return;
        }
        const scrollEl = scrollRef ? scrollRef.current : null;
        if (!state.startedOnHandle && scrollEl && scrollEl.scrollTop > 2) {
          state.cancelled = true;
          return;
        }
        state.engaged = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors
        }
        const panel = panelRef.current;
        if (panel) {
          panel.style.transition = 'none';
          panel.style.willChange = 'transform';
        }
        if (backdropRef) {
          const backdrop = backdropRef.current;
          if (backdrop) {
            backdrop.style.transition = 'none';
          }
        }
      }

      const now = performance.now();
      const dt = Math.max(1, now - state.lastTime);
      const instantVelocity = (e.clientY - state.lastY) / dt;
      state.velocityY = state.velocityY * 0.45 + instantVelocity * 0.55;
      state.lastY = e.clientY;
      state.lastTime = now;

      const offset = Math.max(0, dy);
      const panel = panelRef.current;
      if (panel) {
        panel.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
      if (backdropRef) {
        const backdrop = backdropRef.current;
        if (backdrop) {
          const progress = Math.min(1, offset / 320);
          backdrop.style.opacity = String(Math.max(0.15, 1 - progress * 0.85));
        }
      }
    },
    [backdropRef, panelRef, scrollRef],
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>, cancelled: boolean) => {
      const state = dragRef.current;
      if (!state || state.pointerId !== e.pointerId) return;
      dragRef.current = null;

      if (state.engaged) {
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore release errors
        }
      }

      if (!state.engaged || state.cancelled) return;

      const dy = Math.max(0, e.clientY - state.startY);
      const shouldDismiss =
        !cancelled &&
        (dy >= dismissDistancePx || (dy >= 40 && state.velocityY >= dismissVelocityPxPerMs));

      const panel = panelRef.current;
      const reduced = prefersReducedMotion();

      if (shouldDismiss) {
        clearSnapBackTimer();
        if (!panel || reduced) {
          clearInlineStyles();
          onDismiss();
          return;
        }
        const travel = Math.max(panel.getBoundingClientRect().height || 360, 260);
        panel.style.transition = 'transform 180ms cubic-bezier(0.32, 0.72, 0, 1)';
        panel.style.transform = `translate3d(0, ${Math.round(travel)}px, 0)`;
        if (backdropRef) {
          const backdrop = backdropRef.current;
          if (backdrop) {
            backdrop.style.transition = 'opacity 160ms ease-out';
            backdrop.style.opacity = '0';
          }
        }
        dismissTimerRef.current = window.setTimeout(() => {
          dismissTimerRef.current = null;
          clearInlineStyles();
          onDismiss();
        }, 180);
        return;
      }

      clearSnapBackTimer();

      if (panel) {
        panel.style.transition = reduced
          ? 'none'
          : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
        panel.style.transform = 'translate3d(0, 0, 0)';
      }
      if (backdropRef) {
        const backdrop = backdropRef.current;
        if (backdrop) {
          backdrop.style.transition = reduced ? 'none' : 'opacity 200ms ease';
          backdrop.style.opacity = '';
        }
      }

      if (reduced) {
        clearInlineStyles();
      } else {
        snapBackTimerRef.current = window.setTimeout(() => {
          snapBackTimerRef.current = null;
          if (!dragRef.current && dismissTimerRef.current === null) {
            if (panel && panelRef.current === panel) {
              panel.style.transition = '';
              panel.style.transform = '';
              panel.style.willChange = '';
            }
            if (backdropRef) {
              const backdrop = backdropRef.current;
              if (backdrop) {
                backdrop.style.transition = '';
              }
            }
          }
        }, 230);
      }
    },
    [
      backdropRef,
      clearInlineStyles,
      clearSnapBackTimer,
      dismissDistancePx,
      dismissVelocityPxPerMs,
      onDismiss,
      panelRef,
    ],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLElement>) => finishDrag(e, false),
    [finishDrag],
  );

  const onPointerCancel = useCallback(
    (e: React.PointerEvent<HTMLElement>) => finishDrag(e, true),
    [finishDrag],
  );

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
  };
}
