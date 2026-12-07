import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { preloadCoachRoute, shouldPreloadCoachOnBoot } from './lib/route-preload';
import './index.css';

// Recover cleanly from stale dynamic-chunk preload failures after a deploy
// and un-waterfall direct `/coach` cold boots before React mounts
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
    void preloadCoachRoute();
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
