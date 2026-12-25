import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { useTouchZoomPolicy } from '../hooks/useTouchZoomPolicy';
import { scrollIntoViewSafe } from '../lib/apex-utils';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default function RootLayout() {
  useTouchZoomPolicy();

  const location = useLocation();
  const navType = useNavigationType();
  const currentOutlet = useOutlet();
  const prevPathnameRef = useRef<string | null>(null);

  const routeKey = `${location.pathname}${location.search}${location.hash}`;
  const [menuRouteKey, setMenuRouteKey] = useState<string | null>(null);
  const isMenuOpen = menuRouteKey === routeKey;
  const setIsMenuOpen = useCallback(
    (open: boolean) => setMenuRouteKey(open ? routeKey : null),
    [routeKey],
  );

  useIsomorphicLayoutEffect(() => {
    const { pathname, hash } = location;
    let rafId: number | null = null;
    let timerId: number | null = null;
    let hashObserver: MutationObserver | null = null;
    let hashTimeoutId: number | null = null;
    let removeCancelListeners: (() => void) | null = null;

    if (hash) {
      const targetId = hash.replace(/^#/, '');
      const el = document.getElementById(targetId);
      if (el) {
        scrollIntoViewSafe(el);
        prevPathnameRef.current = pathname;
        return;
      }
      if (targetId && typeof MutationObserver !== 'undefined') {
        const container = document.getElementById('main-content') ?? document.body;
        const stopObserving = () => {
          hashObserver?.disconnect();
          hashObserver = null;
          if (hashTimeoutId !== null) {
            window.clearTimeout(hashTimeoutId);
            hashTimeoutId = null;
          }
        };
        hashObserver = new MutationObserver(() => {
          const deferredEl = document.getElementById(targetId);
          if (deferredEl) {
            scrollIntoViewSafe(deferredEl);
            stopObserving();
          }
        });
        hashObserver.observe(container, { childList: true, subtree: true });
        hashTimeoutId = window.setTimeout(stopObserving, 3000);
        prevPathnameRef.current = pathname;
        return stopObserving;
      }
    }

    // Query-only transitions (such as opening/closing `?modal=inquiries`)
    // stay on the exact same pathname and must never snap or restore scroll.
    if (prevPathnameRef.current === pathname) {
      return;
    }

    if (navType === 'POP') {
      let savedScroll: string | null;
      try {
        savedScroll = window.sessionStorage.getItem(`hq-scroll-${pathname}`);
      } catch {
        savedScroll = null;
      }
      if (savedScroll !== null) {
        const targetY = Number.parseInt(savedScroll, 10);
        if (Number.isFinite(targetY)) {
          let cancelled = false;
          const cancelRestore = () => {
            cancelled = true;
            if (rafId !== null) {
              window.cancelAnimationFrame(rafId);
              rafId = null;
            }
            if (timerId !== null) {
              window.clearTimeout(timerId);
              timerId = null;
            }
            removeCancelListeners?.();
            removeCancelListeners = null;
          };

          const detach = () => {
            window.removeEventListener('wheel', cancelRestore);
            window.removeEventListener('touchstart', cancelRestore);
            window.removeEventListener('keydown', cancelRestore);
          };
          removeCancelListeners = detach;

          window.addEventListener('wheel', cancelRestore, { passive: true, once: true });
          window.addEventListener('touchstart', cancelRestore, { passive: true, once: true });
          window.addEventListener('keydown', cancelRestore, { passive: true, once: true });

          const restore = () => {
            if (!cancelled) {
              window.scrollTo({ top: targetY, left: 0, behavior: 'auto' });
            }
          };
          restore();
          rafId = window.requestAnimationFrame(() => {
            restore();
            timerId = window.setTimeout(() => {
              restore();
              detach();
              removeCancelListeners = null;
            }, 100);
          });
        }
      }
    } else if (prevPathnameRef.current !== null && prevPathnameRef.current !== pathname) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      rafId = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      });
    }

    prevPathnameRef.current = pathname;
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (timerId !== null) window.clearTimeout(timerId);
      hashObserver?.disconnect();
      if (hashTimeoutId !== null) window.clearTimeout(hashTimeoutId);
      removeCancelListeners?.();
    };
  }, [location, navType]);

  useEffect(() => {
    const pathname = location.pathname;
    let throttled = false;
    let pendingTrailing = false;
    let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    let timerId: number | null = null;

    const persistScroll = (y: number) => {
      try {
        window.sessionStorage.setItem(`hq-scroll-${pathname}`, String(Math.round(y)));
      } catch {
        // Ignore storage quota or restricted context errors
      }
    };

    const handleScroll = () => {
      lastScrollY = window.scrollY;
      if (throttled) {
        pendingTrailing = true;
        return;
      }
      persistScroll(lastScrollY);
      throttled = true;
      pendingTrailing = false;
      timerId = window.setTimeout(() => {
        throttled = false;
        timerId = null;
        if (pendingTrailing) {
          pendingTrailing = false;
          persistScroll(lastScrollY);
        }
      }, 200);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      if (pendingTrailing) {
        persistScroll(lastScrollY);
      }
    };
  }, [location.pathname]);

  return (
    <div className="min-h-[100dvh] flex flex-col font-sans antialiased bg-[#fafafa] dark:bg-[#030303] text-zinc-950 dark:text-white selection:bg-amber-400 selection:text-zinc-950 transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[600] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-zinc-950 focus:text-white dark:focus:bg-white dark:focus:text-zinc-950 focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to content
      </a>

      <Navigation isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />

      <main
        id="main-content"
        className="relative z-10 flex-1 pt-[calc(var(--hq-header-h)+var(--safe-top))]"
      >
        <ErrorBoundary resetKey={location.pathname}>{currentOutlet}</ErrorBoundary>
      </main>

      <Footer />
    </div>
  );
}
