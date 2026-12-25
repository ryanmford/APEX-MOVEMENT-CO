import { useEffect, useId, useRef, useSyncExternalStore } from 'react';
import type React from 'react';

/**
 * Global LIFO modal stack:
 * - Only the top-most open modal/drawer handles Escape or hardware Back.
 * - Background `#root` is isolated via `aria-hidden="true"` + `inert` for body-portaled overlays.
 * - Document/body scroll lock is reference-counted cleanly across iOS WebKit (`position: fixed`)
 *   and desktop (`overflow: hidden` + `--hq-scrollbar-comp`).
 */
const modalStack: string[] = [];
const modalStackListeners = new Set<() => void>();

function notifyModalStackListeners() {
  for (const listener of modalStackListeners) {
    listener();
  }
}

let savedBodyOverflow: string | null = null;
let savedBodyPosition: string | null = null;
let savedBodyTop: string | null = null;
let savedBodyLeft: string | null = null;
let savedBodyRight: string | null = null;
let savedBodyWidth: string | null = null;
let savedHtmlOverflow: string | null = null;
let savedHtmlOverscrollY: string | null = null;
let savedScrollY = 0;
let usedFixedScrollLock = false;
let savedRootAriaHidden: string | null = null;
let savedRootInert = false;
let appliedRootInert = false;

export function isIOSWebKit(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iP(ad|hone|od)/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function setBackgroundRootInert(isInert: boolean, container?: HTMLElement | null) {
  if (typeof document === 'undefined') return;
  const rootEl = document.getElementById('root') as (HTMLElement & { inert?: boolean }) | null;
  if (!rootEl) return;

  if (isInert) {
    if (appliedRootInert) return;
    if (container && rootEl.contains(container)) return;
    savedRootAriaHidden = rootEl.getAttribute('aria-hidden');
    savedRootInert = Boolean(rootEl.inert);
    rootEl.setAttribute('aria-hidden', 'true');
    try {
      rootEl.inert = true;
    } catch {
      // Ignore environments without inert setter support
    }
    appliedRootInert = true;
  } else {
    if (!appliedRootInert) return;
    if (savedRootAriaHidden === null) {
      rootEl.removeAttribute('aria-hidden');
    } else {
      rootEl.setAttribute('aria-hidden', savedRootAriaHidden);
    }
    try {
      rootEl.inert = savedRootInert;
    } catch {
      // Ignore environments without inert setter support
    }
    savedRootAriaHidden = null;
    savedRootInert = false;
    appliedRootInert = false;
  }
}

function pushModal(id: string, container?: HTMLElement | null) {
  const wasActive = modalStack.length > 0;
  const existingIdx = modalStack.indexOf(id);
  if (existingIdx !== -1) modalStack.splice(existingIdx, 1);

  if (modalStack.length === 0 && typeof document !== 'undefined') {
    const html = document.documentElement;
    savedBodyOverflow = document.body.style.overflow;
    savedHtmlOverflow = html.style.overflow;
    savedHtmlOverscrollY = html.style.overscrollBehaviorY;
    html.setAttribute('data-modal-lock', 'true');
    setBackgroundRootInert(true, container);

    if (isIOSWebKit() && typeof window !== 'undefined') {
      usedFixedScrollLock = true;
      savedScrollY = window.scrollY || window.pageYOffset || 0;
      savedBodyPosition = document.body.style.position;
      savedBodyTop = document.body.style.top;
      savedBodyLeft = document.body.style.left;
      savedBodyRight = document.body.style.right;
      savedBodyWidth = document.body.style.width;
      html.style.overscrollBehaviorY = 'none';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${savedScrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
    } else {
      usedFixedScrollLock = false;
      const scrollbarWidth =
        typeof window !== 'undefined' ? Math.max(0, window.innerWidth - html.clientWidth) : 0;
      if (scrollbarWidth > 0) {
        html.style.setProperty('--hq-scrollbar-comp', `${scrollbarWidth}px`);
      }
      html.style.overflow = 'hidden';
      html.style.overscrollBehaviorY = 'none';
      document.body.style.overflow = 'hidden';
    }
  } else if (typeof document !== 'undefined' && !appliedRootInert) {
    setBackgroundRootInert(true, container);
  }

  modalStack.push(id);
  if (!wasActive && modalStack.length > 0) {
    notifyModalStackListeners();
  }
}

function popModal(id: string) {
  const wasActive = modalStack.length > 0;
  const idx = modalStack.indexOf(id);
  if (idx !== -1) modalStack.splice(idx, 1);

  if (modalStack.length === 0 && typeof document !== 'undefined') {
    const html = document.documentElement;
    setBackgroundRootInert(false);
    html.removeAttribute('data-modal-lock');
    document.body.style.overflow = savedBodyOverflow ?? '';
    html.style.overflow = savedHtmlOverflow ?? '';
    html.style.overscrollBehaviorY = savedHtmlOverscrollY ?? '';
    html.style.removeProperty('--hq-scrollbar-comp');

    if (usedFixedScrollLock) {
      document.body.style.position = savedBodyPosition ?? '';
      document.body.style.top = savedBodyTop ?? '';
      document.body.style.left = savedBodyLeft ?? '';
      document.body.style.right = savedBodyRight ?? '';
      document.body.style.width = savedBodyWidth ?? '';
      if (typeof window !== 'undefined') {
        window.scrollTo(0, savedScrollY);
      }
      usedFixedScrollLock = false;
      savedBodyPosition = null;
      savedBodyTop = null;
      savedBodyLeft = null;
      savedBodyRight = null;
      savedBodyWidth = null;
      savedScrollY = 0;
    }

    savedBodyOverflow = null;
    savedHtmlOverflow = null;
    savedHtmlOverscrollY = null;
  }

  if (wasActive && modalStack.length === 0) {
    notifyModalStackListeners();
  }
}

function isTopModal(id: string): boolean {
  return modalStack.length > 0 && modalStack[modalStack.length - 1] === id;
}

export function hasActiveModal(): boolean {
  return modalStack.length > 0;
}

export function subscribeModalStack(listener: () => void): () => void {
  modalStackListeners.add(listener);
  return () => {
    modalStackListeners.delete(listener);
  };
}

export function useIsAnyModalOpen(): boolean {
  return useSyncExternalStore(subscribeModalStack, hasActiveModal, () => false);
}

const OVERLAY_TOKEN_STATE_KEY = '__hqOverlayToken';
let overlayTokenSeq = 0;
const consumedHistoryTokens = new Set<string>();
let pendingReleasedToken: string | null = null;

function readOverlayHistoryToken(): string | null {
  if (typeof window === 'undefined') return null;
  const val = (window.history.state as Record<string, unknown> | null)?.[OVERLAY_TOKEN_STATE_KEY];
  return typeof val === 'string' && val.length > 0 ? val : null;
}

/**
 * Marks an active synthetic overlay history slot (such as the mobile navigation drawer)
 * as consumed when handing off directly to a React Router navigation, so the caller can
 * pass `{ replace: true }` without unmount cleanup firing `window.history.back()`.
 */
export function consumeModalHistorySlotForNavigation(): boolean {
  if (typeof window === 'undefined' || !window.history?.state) return false;
  const token = readOverlayHistoryToken();
  if (token && !consumedHistoryTokens.has(token)) {
    consumedHistoryTokens.add(token);
    if (pendingReleasedToken === token) {
      pendingReleasedToken = null;
    }
    return true;
  }
  return false;
}

export function __resetModalStackForTests(): void {
  while (modalStack.length > 0) {
    popModal(modalStack[modalStack.length - 1]);
  }
  consumedHistoryTokens.clear();
  pendingReleasedToken = null;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isElementVisible(el: HTMLElement): boolean {
  if (el.offsetParent === null && el.getClientRects().length === 0) return false;
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const style = window.getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') return false;
  }
  return true;
}

export interface UseModalBehaviorOptions {
  enableBackClose?: boolean;
}

export function useModalBehavior(
  isOpen: boolean,
  onClose: () => void,
  containerRef?: React.RefObject<HTMLElement | null>,
  options?: UseModalBehaviorOptions,
) {
  const id = useId();
  const onCloseRef = useRef(onClose);
  const enableBackClose = Boolean(options?.enableBackClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused =
      typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;

    pushModal(id, containerRef?.current);
    setBackgroundRootInert(true, containerRef?.current);

    let stateToken: string | null = null;
    let closedViaPopState = false;

    if (
      enableBackClose &&
      typeof window !== 'undefined' &&
      typeof window.history?.pushState === 'function'
    ) {
      if (pendingReleasedToken && readOverlayHistoryToken() === pendingReleasedToken) {
        stateToken = pendingReleasedToken;
        pendingReleasedToken = null;
      } else {
        stateToken = `hq-overlay-${++overlayTokenSeq}`;
        try {
          const currentState =
            window.history.state && typeof window.history.state === 'object'
              ? (window.history.state as Record<string, unknown>)
              : {};
          const { key: _omitRouterKey, ...restState } = currentState;
          void _omitRouterKey;
          window.history.pushState(
            { ...restState, [OVERLAY_TOKEN_STATE_KEY]: stateToken },
            '',
          );
        } catch {
          stateToken = null;
        }
      }
    }

    const handlePopState = () => {
      if (!stateToken) return;
      if (readOverlayHistoryToken() !== stateToken && isTopModal(id)) {
        closedViaPopState = true;
        onCloseRef.current();
      }
    };

    if (stateToken) {
      window.addEventListener('popstate', handlePopState);
    }

    const focusFirstInside = () => {
      const container = containerRef?.current;
      if (!container) return;
      const firstFocusable = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).find(isElementVisible);
      if (firstFocusable) {
        firstFocusable.focus({ preventScroll: true });
      } else {
        container.focus({ preventScroll: true });
      }
    };

    const focusTimer = window.setTimeout(() => {
      const container = containerRef?.current;
      if (!container) return;
      if (!container.contains(document.activeElement)) {
        focusFirstInside();
      }
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isTopModal(id)) return;
      if (e.key === 'Escape') {
        if (e.defaultPrevented) return;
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

    const handleFocusIn = (e: FocusEvent) => {
      if (!isTopModal(id)) return;
      const container = containerRef?.current;
      const target = e.target as HTMLElement | null;
      if (!container || !target) return;
      if (container.contains(target)) return;
      if (target.closest('[role="dialog"], [role="alertdialog"]')) return;
      focusFirstInside();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
      if (stateToken) {
        window.removeEventListener('popstate', handlePopState);
      }
      popModal(id);

      if (stateToken && !closedViaPopState && typeof window !== 'undefined') {
        const tokenToClean = stateToken;
        if (readOverlayHistoryToken() === tokenToClean) {
          pendingReleasedToken = tokenToClean;
          queueMicrotask(() => {
            if (pendingReleasedToken !== tokenToClean) {
              return;
            }
            pendingReleasedToken = null;
            if (consumedHistoryTokens.has(tokenToClean)) {
              consumedHistoryTokens.delete(tokenToClean);
              return;
            }
            if (readOverlayHistoryToken() === tokenToClean) {
              window.history.back();
            }
          });
        } else {
          consumedHistoryTokens.delete(tokenToClean);
        }
      } else if (stateToken) {
        consumedHistoryTokens.delete(stateToken);
      }

      if (
        previouslyFocused &&
        typeof previouslyFocused.focus === 'function' &&
        previouslyFocused.isConnected
      ) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [isOpen, id, containerRef, enableBackClose]);
}
