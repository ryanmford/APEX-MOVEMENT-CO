import React, { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import { preloadCoachRoute, shouldPreloadCoachOnBoot } from './lib/route-preload';
import './index.css';

async function boot() {
  let preloadedCoachElement: React.ReactNode;

  if (typeof window !== 'undefined') {
    window.addEventListener('vite:preloadError', (event) => {
      try {
        const key = 'hq_chunk_reload_ts';
        const last = Number(sessionStorage.getItem(key) || '0');
        const now = Date.now();
        if (!last || now - last > 15000) {
          event.preventDefault();
          sessionStorage.setItem(key, String(now));
          window.location.reload();
        }
      } catch {
        // Ignore storage access errors in restricted contexts
      }
    });

    if (shouldPreloadCoachOnBoot(window.location.pathname, import.meta.env.BASE_URL)) {
      const CoachComponent = await preloadCoachRoute({ essential: true });
      if (CoachComponent) {
        preloadedCoachElement = React.createElement(CoachComponent);
      }
    }
  }

  const rootEl = document.getElementById('root')!;
  if (rootEl.hasAttribute('data-hq-boot-fallback')) {
    rootEl.removeAttribute('data-hq-boot-fallback');
    rootEl.textContent = '';
  }

  const appTree = (
    <StrictMode>
      <App coachElement={preloadedCoachElement} />
    </StrictMode>
  );

  if (rootEl.firstElementChild !== null) {
    hydrateRoot(rootEl, appTree);
  } else {
    createRoot(rootEl).render(appTree);
  }

  (window as Window & { __hqMarkMounted?: () => void }).__hqMarkMounted?.();
}

void boot();
