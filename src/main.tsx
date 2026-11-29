import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Recover cleanly from stale dynamic-chunk preload failures after a deploy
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
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
