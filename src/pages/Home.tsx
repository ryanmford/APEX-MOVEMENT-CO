import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SEO } from '../components/SEO';
import { ModalShell } from '../components/ModalShell';
import { InquiriesList } from '../components/InquiriesList';
import {
  CONFIG,
  ECOSYSTEM_PATHWAY,
  ECOSYSTEM_STATS,
  HERO_CLIPS,
  PORTFOLIO_APPS,
  PORTFOLIO_CORE,
  PORTFOLIO_RESOURCES,
} from '../data';
import { useAppContext } from '../contexts/AppContext';
import { buildSisterAppUrl, cn } from '../lib/apex-utils';
import type { EcosystemAccent, PortfolioProject } from '../types';

const ACCENT_LINE: Record<EcosystemAccent, string> = {
  neutral: 'bg-zinc-950 dark:bg-white',
  blue: 'bg-[#3b82f6]',
  violet: 'bg-[#a855f7]',
  amber: 'bg-amber-500',
};

const ACCENT_TEXT: Record<EcosystemAccent, string> = {
  neutral: 'text-zinc-600 dark:text-zinc-400',
  blue: 'text-blue-600 dark:text-blue-400',
  violet: 'text-purple-600 dark:text-purple-400',
  amber: 'text-amber-700 dark:text-amber-400',
};

const ACCENT_HOVER_BORDER: Record<EcosystemAccent, string> = {
  neutral: 'hover:border-zinc-400 dark:hover:border-white/25',
  blue: 'hover:border-blue-500/50 dark:hover:border-blue-400/50',
  violet: 'hover:border-purple-500/50 dark:hover:border-purple-400/50',
  amber: 'hover:border-amber-500/50 dark:hover:border-amber-400/50',
};

function EcosystemAppCard({
  project,
  theme,
  className,
}: {
  project: PortfolioProject;
  theme: 'light' | 'dark';
  className?: string;
}) {
  const resolvedHref = project.supportsThemeParam
    ? buildSisterAppUrl(project.href, { theme })
    : project.href;

  return (
    <article
      className={cn(
        'group relative flex flex-col justify-between p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.09] bg-white dark:bg-[#09090b] transition-colors duration-200',
        ACCENT_HOVER_BORDER[project.accent],
        className,
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums">
            <span
              className={cn('w-4 h-[2px] shrink-0', ACCENT_LINE[project.accent])}
              aria-hidden="true"
            />
            <span className="text-zinc-400 dark:text-zinc-500">{project.index}</span>
            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
              ·
            </span>
            <span className={cn('font-semibold', ACCENT_TEXT[project.accent])}>
              {project.category}
            </span>
          </div>

          <a
            href={resolvedHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-zinc-200 dark:border-white/12 bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-950 hover:text-white hover:border-zinc-950 dark:hover:bg-white dark:hover:text-zinc-950 dark:hover:border-white font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
          >
            <span>{project.ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white mb-3">
          <a
            href={resolvedHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:underline"
          >
            {project.title}
          </a>
        </h3>

        <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-2xl">
          {project.summary}
        </p>

        {project.statsLine && (
          <p className="mt-4 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {project.statsLine}
          </p>
        )}
      </div>

      {/* Deep-Link Launch Bar + Unboxed Spec Metadata */}
      <div className="mt-7 pt-5 border-t border-zinc-200/80 dark:border-white/[0.06] flex flex-col gap-3">
        {project.deepLinks && project.deepLinks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2" aria-label={`${project.title} quick links`}>
            {project.deepLinks.map((deep) => (
              <a
                key={deep.path}
                href={buildSisterAppUrl(project.href, { path: deep.path, theme })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[36px] px-3 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/90 dark:bg-white/[0.03] text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-white/25 hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <span>{deep.label}</span>
                <ArrowUpRight className="w-3 h-3 opacity-60 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-500">
          {project.meta}
        </span>
      </div>
    </article>
  );
}

function CoreProjectCard({
  project,
  theme,
  className,
}: {
  project: PortfolioProject;
  theme: 'light' | 'dark';
  className?: string;
}) {
  const resolvedHref = project.supportsThemeParam
    ? buildSisterAppUrl(project.href, { theme })
    : project.href;

  const cardClasses = cn(
    'group relative flex flex-col justify-between p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.09] bg-white dark:bg-[#09090b] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white',
    ACCENT_HOVER_BORDER[project.accent],
    className,
  );

  const inner = (
    <>
      <div>
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums">
            <span
              className={cn('w-4 h-[2px] shrink-0', ACCENT_LINE[project.accent])}
              aria-hidden="true"
            />
            <span className="text-zinc-400 dark:text-zinc-500">{project.index}</span>
            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
              ·
            </span>
            <span className={cn('font-semibold', ACCENT_TEXT[project.accent])}>
              {project.category}
            </span>
          </div>
          {project.internal ? (
            <ArrowRight
              className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0"
              aria-hidden="true"
            />
          ) : (
            <ArrowUpRight
              className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
              aria-hidden="true"
            />
          )}
        </div>

        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white mb-3">
          {project.title}
        </h3>

        <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-xl">
          {project.summary}
        </p>
      </div>

      <div className="mt-8 pt-5 border-t border-zinc-200/80 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-500">
          {project.meta}
        </span>
        <span className="font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white whitespace-nowrap shrink-0">
          {project.ctaLabel}
        </span>
      </div>
    </>
  );

  if (project.internal) {
    return (
      <Link to={project.href} className={cardClasses}>
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={resolvedHref}
      target="_blank"
      rel="noopener noreferrer"
      className={cardClasses}
    >
      {inner}
    </a>
  );
}

const maxActiveCountries = Math.max(
  ECOSYSTEM_STATS.apw.countries,
  ECOSYSTEM_STATS.speed.countries,
  ECOSYSTEM_STATS.skill.countries,
);

const PROOF_METRICS = [
  { value: 'Est. 2009', label: 'Original parkour gym in Denver, CO' },
  { value: '350+', label: 'Certified coaches trained worldwide' },
  {
    value: `${ECOSYSTEM_STATS.apw.spots.toLocaleString('en-US')} Spots`,
    label: `Mapped across ${maxActiveCountries} countries`,
  },
  {
    value: `${ECOSYSTEM_STATS.apw.clips.toLocaleString('en-US')} Clips`,
    label: `Verified across ${ECOSYSTEM_STATS.apw.players.toLocaleString('en-US')} active players`,
  },
];

const HERO_CLIP_STORAGE_KEY = 'apex_hq_hero_clip_index';

function getInitialHeroClipIndex(): number {
  if (typeof window === 'undefined' || HERO_CLIPS.length === 0) return 0;
  try {
    const raw = window.sessionStorage.getItem(HERO_CLIP_STORAGE_KEY);
    const prev = raw !== null ? Number.parseInt(raw, 10) : -1;
    const next = Number.isFinite(prev) && prev >= 0 ? (prev + 1) % HERO_CLIPS.length : 0;
    window.sessionStorage.setItem(HERO_CLIP_STORAGE_KEY, String(next));
    return next;
  } catch {
    return 0;
  }
}

type ClipMediaTier = 'mp4' | 'gif' | 'poster';

function HeroMediaReel() {
  const [clipIndex, setClipIndex] = useState<number>(getInitialHeroClipIndex);
  const [tierById, setTierById] = useState<Record<string, ClipMediaTier>>({});
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const activeClip = HERO_CLIPS[clipIndex] ?? HERO_CLIPS[0];
  const activeTier: ClipMediaTier = tierById[activeClip.id] ?? 'mp4';

  const fallbackTier = useCallback((clipId: string, nextTier: ClipMediaTier) => {
    setTierById((prev) => (prev[clipId] === nextTier ? prev : { ...prev, [clipId]: nextTier }));
  }, []);

  const selectClip = useCallback((index: number) => {
    setClipIndex(index);
    try {
      window.sessionStorage.setItem(HERO_CLIP_STORAGE_KEY, String(index));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (activeTier !== 'mp4') return;
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    video.defaultMuted = true;
    video.muted = true;

    let inView = true;

    const syncPlayback = () => {
      if (reducedMotion || !inView || document.visibilityState !== 'visible') {
        video.pause();
        return;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay blocked; crisp poster remains visible
        });
      }
    };

    syncPlayback();

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          syncPlayback();
        },
        { threshold: 0.15 },
      );
      observer.observe(container);
    }

    const onVisibilityChange = () => syncPlayback();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [activeClip.id, activeTier, reducedMotion]);

  return (
    <div className="lg:col-span-5 flex justify-center lg:justify-end">
      <div
        ref={containerRef}
        className="relative w-full h-[250px] sm:h-auto sm:max-w-[330px] sm:aspect-[4/5] rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-zinc-950"
      >
        {activeTier === 'mp4' ? (
          <video
            key={activeClip.id}
            ref={videoRef}
            src={activeClip.mp4}
            poster={activeClip.poster}
            autoPlay={!reducedMotion}
            loop
            muted
            playsInline
            preload="metadata"
            aria-label={activeClip.alt}
            onError={() => fallbackTier(activeClip.id, 'gif')}
            className="w-full h-full object-cover object-[50%_35%]"
          />
        ) : activeTier === 'gif' && !reducedMotion ? (
          <img
            key={`${activeClip.id}-gif`}
            src={activeClip.fallbackGif}
            alt={activeClip.alt}
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => fallbackTier(activeClip.id, 'poster')}
            className="w-full h-full object-cover object-[50%_35%]"
          />
        ) : (
          <img
            key={`${activeClip.id}-poster`}
            src={activeClip.poster}
            alt={activeClip.alt}
            decoding="async"
            className="w-full h-full object-cover object-[50%_35%]"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 px-3 pb-2 pt-3 flex items-center justify-between gap-2">
          <div className="flex items-center" role="group" aria-label="Apex training footage clips">
            {HERO_CLIPS.map((clip, idx) => {
              const isActive = idx === clipIndex;
              return (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => selectClip(idx)}
                  aria-label={`Play Apex clip ${idx + 1} of ${HERO_CLIPS.length}`}
                  aria-pressed={isActive}
                  className={cn(
                    'min-h-[44px] min-w-[40px] px-2 inline-flex flex-col items-center justify-center gap-1 font-mono text-[11px] tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md',
                    isActive ? 'text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200',
                  )}
                >
                  <span>{clip.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-[2px] w-4 rounded-full transition-colors',
                      isActive ? 'bg-white' : 'bg-white/20',
                    )}
                  />
                </button>
              );
            })}
          </div>

          <Link
            to="/coach"
            className="min-h-[44px] px-2 inline-flex items-center font-mono text-[11px] font-semibold text-amber-300 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md"
          >
            {CONFIG.cohort.nextCohort} Waitlist
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { theme } = useAppContext();
  const [inquiriesOpen, setInquiriesOpen] = useState(false);
  const closeInquiries = useCallback(() => setInquiriesOpen(false), []);

  return (
    <div className="w-full">
      <SEO route="home" />

      {/* Hero Section — Balanced 2-Column Editorial Split + Above-the-Fold Ecosystem Routing */}
      <section className="relative overflow-hidden border-b border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#050507] pt-[4.75rem] pb-10 sm:pt-24 sm:pb-14 px-4 sm:px-6">
        <div
          aria-hidden="true"
          className="hq-arch-grid pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.22]"
        />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                {/* Tri-Discipline Architectural Signal Bar */}
                <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-2.5 sm:mb-4">
                  <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
                    <span className="w-3 sm:w-3.5 h-[2px] rounded-full bg-[#3b82f6]" />
                    <span className="w-3 sm:w-3.5 h-[2px] rounded-full bg-[#a855f7]" />
                    <span className="w-3 sm:w-3.5 h-[2px] rounded-full bg-[#f97316]" />
                  </span>
                  <span className="whitespace-nowrap">
                    Denver, CO · Est. 2009
                    <span className="hidden sm:inline"> · Global Parkour Collective</span>
                  </span>
                </div>

                <h1 className="font-display text-[2.125rem] sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight leading-[1.03] text-zinc-950 dark:text-white mb-2.5 sm:mb-5">
                  Move better in the real world.
                </h1>

                <p className="text-sm sm:text-lg leading-snug sm:leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-xl mb-4 sm:mb-7">
                  Physics-based parkour coaching, accredited mentorship, and open global progression
                  platforms built for athletes and coaches.
                </p>

                <div className="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 mb-3.5 sm:mb-6">
                  <a
                    href={CONFIG.skoolLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 min-h-[44px] sm:min-h-[48px] px-3 sm:px-7 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-xs sm:text-sm hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span className="sm:hidden">Parkour Skool</span>
                    <span className="hidden sm:inline">{CONFIG.cta}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                  </a>

                  <Link
                    to="/coach"
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 min-h-[44px] sm:min-h-[48px] px-3 sm:px-6 rounded-xl border border-zinc-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.03] text-zinc-950 dark:text-white font-semibold text-xs sm:text-sm hover:bg-zinc-100 dark:hover:bg-white/[0.08] active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span>Coach Mentorship</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Above-the-Fold Sister App Quick Launch Strip */}
              <div className="pt-2.5 sm:pt-4 border-t border-zinc-200/80 dark:border-white/[0.07]">
                <div className="flex items-center justify-between sm:justify-start sm:flex-wrap gap-x-2 sm:gap-x-3 gap-y-1 text-[11px] sm:text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  <a
                    href={buildSisterAppUrl(CONFIG.links.apw, { theme })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap"
                  >
                    <span
                      className="w-2 sm:w-2.5 h-[2px] bg-zinc-950 dark:bg-white shrink-0"
                      aria-hidden="true"
                    />
                    <span className="sm:hidden">APW</span>
                    <span className="hidden sm:inline">Apex Parkour World</span>
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                  </a>
                  <span aria-hidden="true" className="hidden sm:inline text-zinc-300 dark:text-zinc-700">
                    ·
                  </span>
                  <a
                    href={buildSisterAppUrl(CONFIG.links.speedRun, { theme })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap"
                  >
                    <span className="w-2 sm:w-2.5 h-[2px] bg-[#3b82f6] shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">Speed Run</span>
                    <span className="hidden sm:inline">Apex Speed Run</span>
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                  </a>
                  <span aria-hidden="true" className="hidden sm:inline text-zinc-300 dark:text-zinc-700">
                    ·
                  </span>
                  <a
                    href={buildSisterAppUrl(CONFIG.links.skillRun, { theme })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap"
                  >
                    <span className="w-2 sm:w-2.5 h-[2px] bg-[#a855f7] shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">Skill Run</span>
                    <span className="hidden sm:inline">Apex Skill Run</span>
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Authentic Apex Movement Footage Reel */}
            <HeroMediaReel />
          </div>

          {/* Full-Width Build-Time Ecosystem Pulse Row */}
          <div className="mt-8 sm:mt-10 pt-6 sm:pt-7 border-t border-zinc-200 dark:border-white/[0.08] grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
            {PROOF_METRICS.map((item) => (
              <div key={item.value} className="space-y-1">
                <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-zinc-950 dark:text-white">
                  {item.value}
                </div>
                <div className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1: The Connected Apex Web Apps (Deep-Link Launchpads) */}
      <section id="ecosystem" className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-20">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                Apex Network
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Open parkour platforms
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-md">
              Three live web apps unifying speed courses, skill sends, and the Level-Up System on
              one public record.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {PORTFOLIO_APPS.map((project) => (
              <EcosystemAppCard
                key={project.id}
                project={project}
                theme={theme}
                className={project.featured ? 'md:col-span-2' : undefined}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: How the Ecosystem Connects (4-Stage Pathway) */}
      <section
        id="pathway"
        className="py-16 sm:py-20 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.015] scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                Ecosystem Loop
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                How every Apex project connects
              </h2>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
              One coherent path from first Foundations reps to verified public progression and a
              professional coaching career.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-200 dark:border-white/[0.08] rounded-2xl overflow-hidden bg-white dark:bg-[#09090b] divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 dark:divide-white/[0.08]">
            {ECOSYSTEM_PATHWAY.map((item) => {
              const resolvedHref = item.supportsThemeParam
                ? buildSisterAppUrl(item.href, { theme })
                : item.href;

              const content = (
                <>
                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs tabular-nums mb-4">
                      <span
                        className={cn('w-3 h-[2px] shrink-0', ACCENT_LINE[item.accent])}
                        aria-hidden="true"
                      />
                      <span className="text-zinc-400 dark:text-zinc-500">{item.step}.</span>
                      <span className={cn('font-semibold', ACCENT_TEXT[item.accent])}>
                        {item.verb}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {item.summary}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-zinc-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2 text-xs font-display font-bold uppercase tracking-wider text-zinc-950 dark:text-white">
                    <span>{item.destinationLabel}</span>
                    {item.internal ? (
                      <ArrowRight
                        className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </>
              );

              const stepClasses =
                'group p-6 flex flex-col justify-between hover:bg-zinc-50 dark:hover:bg-white/[0.025] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white';

              return item.internal ? (
                <Link key={item.step} to={item.href} className={stepClasses}>
                  {content}
                </Link>
              ) : (
                <a
                  key={item.step}
                  href={resolvedHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={stepClasses}
                >
                  {content}
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Coaching, Community & Flagship Gym */}
      <section
        id="apex"
        className="py-16 sm:py-24 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/[0.08] scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                Education &amp; Practice
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Coaching, community, and gym
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-md">
              Built for practitioners training for longevity and coaches turning craft into a
              career.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {PORTFOLIO_CORE.map((project) => (
              <CoreProjectCard key={project.id} project={project} theme={theme} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Writing, Gear, Archive & Inquiries */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.015]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 mb-2">
              More From Apex
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Writing, apparel, archive, and inquiries
            </h2>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-white/[0.08] border-y border-zinc-200 dark:border-white/[0.08]">
            {PORTFOLIO_RESOURCES.map((item) => (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-100/60 dark:hover:bg-white/[0.02] -mx-3 px-3 rounded-xl transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-500">
                      {item.meta}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{item.subtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white shrink-0">
                  {item.ctaLabel}
                  <ArrowUpRight
                    className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    aria-hidden="true"
                  />
                </span>
              </a>
            ))}

            <button
              type="button"
              onClick={() => setInquiriesOpen(true)}
              className="group w-full text-left py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-100/60 dark:hover:bg-white/[0.02] -mx-3 px-3 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                    Projects, Media &amp; Partnerships
                  </h3>
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-500">
                    Stunts · Events · Coaching · Press
                  </span>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Direct routing for commercial projects, facility events, and mentorship calls.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white shrink-0">
                Route Inquiry
                <ArrowRight
                  className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        </div>
      </section>

      <ModalShell
        isOpen={inquiriesOpen}
        onClose={closeInquiries}
        title="Projects, Media & Inquiries"
      >
        <InquiriesList />
      </ModalShell>
    </div>
  );
}
