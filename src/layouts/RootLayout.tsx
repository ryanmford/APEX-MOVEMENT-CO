import React, { useState, useEffect } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { scrollIntoViewSafe } from '../lib/apex-utils';

export default function RootLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const currentOutlet = useOutlet();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        scrollIntoViewSafe(el);
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return (
    <div className="min-h-[100dvh] flex flex-col font-sans antialiased bg-[#fafafa] dark:bg-[#030303] text-zinc-950 dark:text-white selection:bg-amber-400 selection:text-zinc-950 transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[600] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-zinc-950 focus:text-white dark:focus:bg-white dark:focus:text-zinc-950 focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to content
      </a>

      <Navigation isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />

      <main id="main-content" className="relative z-10 flex-1">
        <ErrorBoundary resetKey={pathname}>{currentOutlet}</ErrorBoundary>
      </main>

      <Footer />
    </div>
  );
}
