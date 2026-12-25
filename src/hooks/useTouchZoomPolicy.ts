import { useEffect } from 'react';

export const NO_PAGE_ZOOM_SELECTOR = '[data-hq-no-page-zoom="true"]';

/**
 * HQ-scoped Mobile Touch & Zoom Policy (`SKILL-109` / `SPEED-145` / `APW-043`):
 * - Reading surfaces (`/` and `/coach` prose, cards, modal scroll bodies) allow native
 *   pinch-to-zoom freely (WCAG 1.4.4, unlocked `<meta name="viewport">`).
 * - Fixed chrome, sticky bars, and modal grab handles (`[data-hq-no-page-zoom="true"]`)
 *   suppress native Safari page-zoom gestures so fixed overlays never trap the viewport.
 */
export function shouldPreventNativePageZoom(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const candidate =
    typeof (target as Element).closest === 'function'
      ? (target as Element)
      : (target as Node).parentElement &&
          typeof (target as Node).parentElement!.closest === 'function'
        ? (target as Node).parentElement
        : null;

  return Boolean(candidate?.closest(NO_PAGE_ZOOM_SELECTOR));
}

export function useTouchZoomPolicy(): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleGesture = (e: Event) => {
      if (shouldPreventNativePageZoom(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('gesturestart', handleGesture, { passive: false });
    document.addEventListener('gesturechange', handleGesture, { passive: false });
    return () => {
      document.removeEventListener('gesturestart', handleGesture);
      document.removeEventListener('gesturechange', handleGesture);
    };
  }, []);
}
