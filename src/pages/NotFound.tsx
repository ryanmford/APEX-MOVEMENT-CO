import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SEO } from '../components/SEO';
import { CONFIG } from '../data';
import { useAppContext } from '../contexts/AppContext';
import { preloadCoachRoute } from '../lib/route-preload';

export default function NotFound() {
  const { trackUrl } = useAppContext();

  return (
    <section className="min-h-[70dvh] flex items-center justify-center px-4 sm:px-6 pt-[calc(7rem+var(--safe-top))] pb-20">
      <SEO route="notFound" />
      <div className="max-w-lg w-full text-center space-y-6">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
          404 · Route Not Found
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Page not found.
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          That URL does not exist on Apex Movement. Return to the ecosystem hub or jump directly to
          a live Apex platform.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
          <Link
            to="/coach"
            onPointerEnter={preloadCoachRoute}
            onFocus={preloadCoachRoute}
            onTouchStart={preloadCoachRoute}
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-zinc-300 dark:border-white/15 text-sm font-semibold text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
          >
            Coach Mentorship
          </Link>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
          <a
            href={trackUrl(CONFIG.links.apw, { includeTheme: true, placement: '404_apw' })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 min-h-[44px] rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
          >
            <span>Apex Parkour World</span>
            <ArrowUpRight className="w-3 h-3 opacity-60" strokeWidth={2.5} aria-hidden="true" />
          </a>
          <span aria-hidden="true">·</span>
          <a
            href={trackUrl(CONFIG.links.speedRun, { includeTheme: true, placement: '404_speed' })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 min-h-[44px] rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
          >
            <span>Apex Speed Run</span>
            <ArrowUpRight className="w-3 h-3 opacity-60" strokeWidth={2.5} aria-hidden="true" />
          </a>
          <span aria-hidden="true">·</span>
          <a
            href={trackUrl(CONFIG.links.skillRun, { includeTheme: true, placement: '404_skill' })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 min-h-[44px] rounded-md hover:text-zinc-950 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
          >
            <span>Apex Skill Run</span>
            <ArrowUpRight className="w-3 h-3 opacity-60" strokeWidth={2.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
