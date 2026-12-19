import React, { useState, useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SEO } from '../components/SEO';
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
import {
  cn,
  formatSyncDate,
  isSaveDataEnabled,
  isSlowConnection,
  MISSION_TARGETS,
  prefersReducedMotion,
} from '../lib/apex-utils';
import { preloadCoachRoute } from '../lib/route-preload';
import type { EcosystemAccent, PortfolioProject } from '../types';

const ACCENT_LINE: Record<EcosystemAccent, string> = {
  neutral: 'bg-zinc-950 dark:bg-white',
  orange: 'bg-[#f4792f]',
  blue: 'bg-[#3b82f6]',
  violet: 'bg-[#a855f7]',
  amber: 'bg-amber-500',
};

const ACCENT_TEXT: Record<EcosystemAccent, string> = {
  neutral: 'text-zinc-600 dark:text-zinc-400',
  orange: 'text-[#d65317] dark:text-[#f99b52]',
  blue: 'text-[#1d4ed8] dark:text-[#60a5fa]',
  violet: 'text-[#7e22ce] dark:text-[#c084fc]',
  amber: 'text-amber-700 dark:text-amber-400',
};

const ACCENT_HOVER_BORDER: Record<EcosystemAccent, string> = {
  neutral: 'hover:border-zinc-400 dark:hover:border-white/25',
  orange: 'hover:border-[#f4792f]/50 dark:hover:border-[#f99b52]/50',
  blue: 'hover:border-[#3b82f6]/50 dark:hover:border-[#60a5fa]/50',
  violet: 'hover:border-[#a855f7]/50 dark:hover:border-[#c084fc]/50',
  amber: 'hover:border-amber-500/50 dark:hover:border-amber-400/50',
};

function EcosystemAppCard({
  project,
  className,
}: {
  project: PortfolioProject;
  className?: string;
}) {
  const { trackUrl } = useAppContext();
  const resolvedHref = trackUrl(project.href, {
    includeTheme: project.supportsThemeParam,
    placement: `card_${project.id}`,
  });

  return (
    <article
      className={cn(
        'group relative flex flex-col justify-between p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] transition-colors duration-200 has-[h3_a:focus-visible]:ring-2 has-[h3_a:focus-visible]:ring-zinc-950 dark:has-[h3_a:focus-visible]:ring-white',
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

          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.04] group-hover:bg-zinc-950 group-hover:text-white group-hover:border-zinc-950 dark:group-hover:bg-white dark:group-hover:text-zinc-950 dark:group-hover:border-white font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>{project.ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
          </span>
        </div>

        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white mb-3">
          <a
            href={resolvedHref}
            target="_blank"
            rel="noopener noreferrer"
            className="after:absolute after:inset-0 focus-visible:outline-none"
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

      {/* Deep-Link Launch Bar (relative z-10 above stretched card link) + Unboxed Spec Metadata */}
      <div className="mt-7 pt-5 border-t border-zinc-200/80 dark:border-white/[0.06] flex flex-col gap-3">
        {project.deepLinks && project.deepLinks.length > 0 && (
          <div
            className="relative z-10 flex flex-wrap items-center gap-2"
            aria-label={`${project.title} quick links`}
          >
            {project.deepLinks.map((deep) => (
              <a
                key={deep.path}
                href={trackUrl(project.href, {
                  path: deep.path,
                  includeTheme: project.supportsThemeParam,
                  placement: `card_${project.id}_${deep.path.replace(/^\/+/, '')}`,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/90 dark:bg-white/[0.03] text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-white/25 hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <span>{deep.label}</span>
                <ArrowUpRight className="w-3 h-3 opacity-60 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
          {project.meta}
        </span>
      </div>
    </article>
  );
}

function CoreProjectCard({
  project,
  className,
}: {
  project: PortfolioProject;
  className?: string;
}) {
  const { trackUrl } = useAppContext();
  const resolvedHref = project.internal
    ? project.href
    : trackUrl(project.href, {
        includeTheme: project.supportsThemeParam,
        placement: `core_${project.id}`,
      });

  const cardClasses = cn(
    'group relative flex flex-col justify-between p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white',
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
              className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 transition-[color,transform] shrink-0"
              aria-hidden="true"
            />
          ) : (
            <ArrowUpRight
              className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-[color,transform] shrink-0"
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
        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
          {project.meta}
        </span>
        <span className="font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white whitespace-nowrap shrink-0">
          {project.ctaLabel}
        </span>
      </div>
    </>
  );

  if (project.internal) {
    const isCoachLink = project.href === '/coach';
    return (
      <Link
        to={project.href}
        onPointerEnter={isCoachLink ? preloadCoachRoute : undefined}
        onFocus={isCoachLink ? preloadCoachRoute : undefined}
        onTouchStart={isCoachLink ? preloadCoachRoute : undefined}
        className={cardClasses}
      >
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

const maxActiveCities = Math.max(
  ECOSYSTEM_STATS.apw.cities,
  ECOSYSTEM_STATS.speed.cities,
  ECOSYSTEM_STATS.skill.cities,
);

const syncedDateLabel = formatSyncDate(ECOSYSTEM_STATS.syncedAt);

const PROOF_METRICS = [
  { value: 'Est. 2009', label: 'Original parkour gym in Denver, CO' },
  { value: '350+', label: 'Certified coaches trained worldwide' },
  {
    value: `${ECOSYSTEM_STATS.apw.spots.toLocaleString('en-US')} Spots`,
    label: `${maxActiveCountries} countries · ${maxActiveCities} cities mapped`,
  },
  {
    value: `${ECOSYSTEM_STATS.apw.clips.toLocaleString('en-US')} Clips`,
    label: `Verified across ${ECOSYSTEM_STATS.apw.players.toLocaleString('en-US')} active players`,
  },
];

const MISSION_METRICS = [
  {
    label: 'Countries',
    current: maxActiveCountries,
    target: MISSION_TARGETS.countries,
    targetLabel: '100',
    path: '/map',
    barClass: 'bg-[#a855f7]',
  },
  {
    label: 'Players',
    current: ECOSYSTEM_STATS.apw.players,
    target: MISSION_TARGETS.players,
    targetLabel: '1K',
    path: '/players',
    barClass: 'bg-zinc-950 dark:bg-white',
  },
  {
    label: 'Mapped Spots',
    current: ECOSYSTEM_STATS.apw.spots,
    target: MISSION_TARGETS.spots,
    targetLabel: '1K',
    path: '/map',
    barClass: 'bg-[#f4792f]',
  },
  {
    label: 'Verified Clips',
    current: ECOSYSTEM_STATS.apw.clips,
    target: MISSION_TARGETS.clips,
    targetLabel: '10K',
    path: '/hof',
    barClass: 'bg-[#3b82f6]',
  },
];

const CROSSFADE_MS = 320;
const PRE_END_LEAD_SEC = 0.35;

type VideoWithFrameCallback = HTMLVideoElement & {
  requestVideoFrameCallback?: (callback: () => void) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

type ClipFallbackTier = 'gif' | 'poster';

/**
 * Double-buffered A/B hero video deck (adapted from SKILL-015):
 * - Starts deterministically on clip 0 so `<link rel="preload" href="/media/apex-hero-1.webp">`
 *   achieves 100% cold-load LCP hit rate, then auto-advances across clips 01 → 02 → 03
 * - Arms standby slot only after initial clip starts playing
 * - Seamless 320ms crossfade on auto-advance (0.35s before clip end) and manual clip switch
 * - Respects IntersectionObserver, visibilitychange, and prefers-reduced-motion
 */
const emptySubscribe = () => () => {};

function HeroMediaReel() {
  const isClientMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [slotIndices, setSlotIndices] = useState<[number, number]>(() => [
    0,
    HERO_CLIPS.length > 1 ? 1 : 0,
  ]);
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [outgoingSlot, setOutgoingSlot] = useState<0 | 1 | null>(null);
  const [standbyArmed, setStandbyArmed] = useState(false);
  const [hasFirstFrame, setHasFirstFrame] = useState(false);
  const [fallbackById, setFallbackById] = useState<Record<string, ClipFallbackTier>>({});
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);

  const reducedMotion = !isClientMounted
    ? false
    : (motionOverride ?? (prefersReducedMotion() || isSaveDataEnabled()));

  const containerRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<[HTMLVideoElement | null, HTMLVideoElement | null]>([null, null]);
  const activeSlotRef = useRef<0 | 1>(activeSlot);
  const slotIndicesRef = useRef<[number, number]>(slotIndices);
  const inViewRef = useRef(true);
  const reducedMotionRef = useRef(reducedMotion);
  const isSwappingRef = useRef(false);
  const swapCleanupTimerRef = useRef<number | null>(null);
  const swapWaitCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeSlotRef.current = activeSlot;
  }, [activeSlot]);

  useEffect(() => {
    slotIndicesRef.current = slotIndices;
  }, [slotIndices]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  const activeClipIndex = slotIndices[activeSlot];
  const activeClip = HERO_CLIPS[activeClipIndex] ?? HERO_CLIPS[0];
  const activeFallback = fallbackById[activeClip.id];
  const isPosterHidden = hasFirstFrame && !activeFallback && !reducedMotion;

  const clearPendingSwapTimers = useCallback(() => {
    if (swapCleanupTimerRef.current !== null) {
      window.clearTimeout(swapCleanupTimerRef.current);
      swapCleanupTimerRef.current = null;
    }
    if (swapWaitCleanupRef.current) {
      swapWaitCleanupRef.current();
      swapWaitCleanupRef.current = null;
    }
    isSwappingRef.current = false;
  }, []);

  useEffect(() => clearPendingSwapTimers, [clearPendingSwapTimers]);

  const markFallback = useCallback((clipId: string, tier: ClipFallbackTier) => {
    setFallbackById((prev) => (prev[clipId] === tier ? prev : { ...prev, [clipId]: tier }));
  }, []);

  const syncPlayback = useCallback(() => {
    const activeVideo = slotRefs.current[activeSlotRef.current];
    const inactiveVideo = slotRefs.current[activeSlotRef.current === 0 ? 1 : 0];
    if (inactiveVideo && !isSwappingRef.current && !inactiveVideo.paused) {
      inactiveVideo.pause();
    }
    if (!activeVideo) return;
    const currentClipId = HERO_CLIPS[slotIndicesRef.current[activeSlotRef.current]]?.id;
    const shouldPlay =
      !reducedMotionRef.current &&
      inViewRef.current &&
      (!currentClipId || !fallbackById[currentClipId]) &&
      (typeof document === 'undefined' || document.visibilityState === 'visible');

    if (shouldPlay) {
      activeVideo.defaultMuted = true;
      activeVideo.muted = true;
      if (activeVideo.paused) {
        activeVideo.play()?.catch(() => {
          // Autoplay blocked; crisp poster remains visible
        });
      }
    } else if (!activeVideo.paused) {
      activeVideo.pause();
    }
  }, [fallbackById]);

  useEffect(() => {
    const container = containerRef.current;
    const mql =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const onMotionChange = (e: MediaQueryListEvent) => {
      const suppressed = e.matches || isSaveDataEnabled();
      reducedMotionRef.current = suppressed;
      setMotionOverride(suppressed);
      if (suppressed) {
        setHasFirstFrame(false);
      }
      syncPlayback();
    };
    mql?.addEventListener('change', onMotionChange);

    let observer: IntersectionObserver | null = null;
    if (container && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          inViewRef.current = entries.some((entry) => entry.isIntersecting);
          syncPlayback();
        },
        { threshold: 0.1 },
      );
      observer.observe(container);
    }

    document.addEventListener('visibilitychange', syncPlayback);
    if (isClientMounted) {
      syncPlayback();
    }

    return () => {
      observer?.disconnect();
      mql?.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [isClientMounted, syncPlayback]);

  const swapToClipIndex = useCallback(
    (targetIndex: number, requireBuffered: boolean) => {
      if (HERO_CLIPS.length <= 1) return;
      const fromSlot = activeSlotRef.current;
      const currentIdx = slotIndicesRef.current[fromSlot];
      if (targetIndex === currentIdx) return;

      const toSlot: 0 | 1 = fromSlot === 0 ? 1 : 0;
      const nextVideo = slotRefs.current[toSlot] as VideoWithFrameCallback | null;

      // In reduced-motion, fallback mode, or if video element is unavailable, switch immediately
      if (reducedMotionRef.current || fallbackById[HERO_CLIPS[targetIndex].id] || !nextVideo) {
        clearPendingSwapTimers();
        const oldVideo = slotRefs.current[fromSlot];
        if (oldVideo && !oldVideo.paused) oldVideo.pause();
        const nextStandby = (targetIndex + 1) % HERO_CLIPS.length;
        setSlotIndices(toSlot === 0 ? [targetIndex, nextStandby] : [nextStandby, targetIndex]);
        setActiveSlot(toSlot);
        setOutgoingSlot(null);
        setHasFirstFrame(false);
        return;
      }

      if (isSwappingRef.current) {
        clearPendingSwapTimers();
      }

      setStandbyArmed(true);
      const currentStandbyIdx = slotIndicesRef.current[toSlot];
      const targetSrc = HERO_CLIPS[targetIndex].mp4;
      const needsLoad =
        currentStandbyIdx !== targetIndex || !nextVideo.getAttribute('src');

      // Ensure standby slot has the desired clip src loaded
      if (currentStandbyIdx !== targetIndex) {
        setSlotIndices((prev) =>
          toSlot === 0 ? [targetIndex, prev[1]] : [prev[0], targetIndex],
        );
      }
      if (needsLoad) {
        nextVideo.src = targetSrc;
        nextVideo.load();
      }

      if (requireBuffered && nextVideo.readyState < 2) return;

      isSwappingRef.current = true;
      nextVideo.defaultMuted = true;
      nextVideo.muted = true;
      if (nextVideo.currentTime > 0.05) {
        try {
          nextVideo.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
      }

      let committed = false;
      let frameCbHandle: number | null = null;
      let rafHandle: number | null = null;
      let fallbackTimer: number | null = null;

      const detachWaiters = () => {
        nextVideo.removeEventListener('playing', onNextPlaying);
        nextVideo.removeEventListener('error', onNextError);
        if (frameCbHandle !== null && typeof nextVideo.cancelVideoFrameCallback === 'function') {
          nextVideo.cancelVideoFrameCallback(frameCbHandle);
          frameCbHandle = null;
        }
        if (rafHandle !== null) {
          window.cancelAnimationFrame(rafHandle);
          rafHandle = null;
        }
        if (fallbackTimer !== null) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
      };

      const commitSwap = () => {
        if (committed) return;
        committed = true;
        detachWaiters();
        swapWaitCleanupRef.current = null;

        setHasFirstFrame(nextVideo.readyState >= 2);
        setOutgoingSlot(fromSlot);
        setActiveSlot(toSlot);

        swapCleanupTimerRef.current = window.setTimeout(() => {
          swapCleanupTimerRef.current = null;
          const oldVideo = slotRefs.current[fromSlot];
          if (oldVideo) {
            oldVideo.pause();
          }
          const queuedIndex = (targetIndex + 1) % HERO_CLIPS.length;
          setSlotIndices((prev) =>
            fromSlot === 0 ? [queuedIndex, prev[1]] : [prev[0], queuedIndex],
          );
          setOutgoingSlot(null);
          isSwappingRef.current = false;
        }, CROSSFADE_MS + 40);
      };

      const onNextPlaying = () => {
        if (typeof nextVideo.requestVideoFrameCallback === 'function') {
          frameCbHandle = nextVideo.requestVideoFrameCallback(() => commitSwap());
        } else {
          rafHandle = window.requestAnimationFrame(() => commitSwap());
        }
      };

      const onNextError = () => {
        detachWaiters();
        swapWaitCleanupRef.current = null;
        isSwappingRef.current = false;
        const oldVideo = slotRefs.current[fromSlot];
        if (oldVideo && !oldVideo.paused) oldVideo.pause();
        const nextStandby = (targetIndex + 1) % HERO_CLIPS.length;
        markFallback(HERO_CLIPS[targetIndex].id, 'gif');
        setSlotIndices(toSlot === 0 ? [targetIndex, nextStandby] : [nextStandby, targetIndex]);
        setActiveSlot(toSlot);
        setOutgoingSlot(null);
        setHasFirstFrame(false);
      };

      swapWaitCleanupRef.current = detachWaiters;
      nextVideo.addEventListener('playing', onNextPlaying, { once: true });
      nextVideo.addEventListener('error', onNextError, { once: true });
      fallbackTimer = window.setTimeout(commitSwap, 450);

      const playPromise = nextVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => commitSwap());
      }
    },
    [clearPendingSwapTimers, fallbackById, markFallback],
  );

  const slots: Array<0 | 1> = [0, 1];

  return (
    <div className="lg:col-span-5 flex justify-center lg:justify-end">
      <div
        ref={containerRef}
        className="relative w-full h-[250px] sm:h-auto sm:max-w-[330px] lg:max-w-[380px] sm:aspect-[4/5] rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-zinc-950"
      >
        {/* High-priority poster backdrop for instant LCP before first video frame paints */}
        <img
          src={activeClip.poster}
          alt={isPosterHidden ? '' : activeClip.alt}
          aria-hidden={isPosterHidden}
          width={640}
          height={800}
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          className={cn(
            'absolute inset-0 w-full h-full object-cover object-[50%_35%] transition-opacity duration-300',
            isPosterHidden ? 'opacity-0' : 'opacity-100',
          )}
        />

        {isClientMounted && activeFallback === 'gif' && !reducedMotion && (
          <img
            key={`${activeClip.id}-gif`}
            src={activeClip.fallbackGif}
            alt={activeClip.alt}
            width={640}
            height={800}
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => markFallback(activeClip.id, 'poster')}
            className="absolute inset-0 z-10 w-full h-full object-cover object-[50%_35%]"
          />
        )}

        {slots.map((slot) => {
          const isSlotActive = slot === activeSlot;
          const isSlotOutgoing = slot === outgoingSlot;
          const shouldRenderSrc =
            isClientMounted &&
            !reducedMotion &&
            (isSlotActive || isSlotOutgoing || standbyArmed);
          const clipIndex = slotIndices[slot];
          const clip = HERO_CLIPS[clipIndex] ?? HERO_CLIPS[0];
          const videoVisible = isClientMounted && !activeFallback && !reducedMotion;

          return (
            <video
              key={slot}
              ref={(el) => {
                slotRefs.current[slot] = el;
              }}
              src={shouldRenderSrc ? clip.mp4 : undefined}
              poster={isClientMounted && isSlotActive ? clip.poster : undefined}
              autoPlay={isSlotActive && videoVisible}
              muted
              playsInline
              preload={
                isClientMounted && !reducedMotion && (isSlotActive || standbyArmed)
                  ? 'auto'
                  : 'none'
              }
              aria-label={isSlotActive && videoVisible ? clip.alt : undefined}
              aria-hidden={!isSlotActive || !videoVisible}
              onPlaying={() => {
                if (slot === activeSlotRef.current) {
                  setHasFirstFrame(true);
                }
              }}
              onTimeUpdate={(e) => {
                if (
                  slot !== activeSlotRef.current ||
                  isSwappingRef.current ||
                  reducedMotionRef.current
                ) {
                  return;
                }
                const video = e.currentTarget;
                if (!Number.isFinite(video.duration) || video.duration <= 0) return;
                const remaining = video.duration - video.currentTime;
                const armLeadSec = Math.min(2.0, Math.max(1.2, video.duration * 0.45));
                if (!standbyArmed && remaining <= armLeadSec) {
                  setStandbyArmed(true);
                }
                if (remaining <= PRE_END_LEAD_SEC) {
                  const nextIdx = (slotIndicesRef.current[slot] + 1) % HERO_CLIPS.length;
                  swapToClipIndex(nextIdx, true);
                }
              }}
              onEnded={() => {
                if (slot !== activeSlotRef.current || reducedMotionRef.current) return;
                const nextIdx = (slotIndicesRef.current[slot] + 1) % HERO_CLIPS.length;
                swapToClipIndex(nextIdx, false);
              }}
              onError={() => {
                if (slot === activeSlotRef.current) {
                  markFallback(clip.id, 'gif');
                }
              }}
              className={cn(
                'absolute inset-0 w-full h-full object-cover object-[50%_35%] transition-opacity duration-300',
                !videoVisible
                  ? 'opacity-0 z-0 pointer-events-none'
                  : isSlotActive
                    ? 'opacity-100 z-10'
                    : isSlotOutgoing
                      ? 'opacity-100 z-0'
                      : 'opacity-0 z-0 pointer-events-none',
              )}
            />
          );
        })}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 z-30 px-3 pb-2 pt-3 flex items-center justify-between gap-2">
          <div className="flex items-center" role="group" aria-label="Apex training footage clips">
            {HERO_CLIPS.map((clip, idx) => {
              const isActive = idx === activeClipIndex;
              return (
                <button
                  key={clip.id}
                  type="button"
                  onPointerEnter={() => {
                    if (!reducedMotionRef.current) setStandbyArmed(true);
                  }}
                  onFocus={() => {
                    if (!reducedMotionRef.current) setStandbyArmed(true);
                  }}
                  onClick={() => swapToClipIndex(idx, false)}
                  aria-label={`Play Apex clip ${idx + 1} of ${HERO_CLIPS.length}`}
                  aria-pressed={isActive}
                  className={cn(
                    'min-h-[44px] min-w-[44px] px-2 inline-flex flex-col items-center justify-center gap-1 font-mono text-[11px] tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md',
                    isActive ? 'text-white font-semibold' : 'text-zinc-300 hover:text-white',
                  )}
                >
                  <span>{clip.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-[2px] w-4 rounded-full transition-colors',
                      isActive ? 'bg-white' : 'bg-white/30',
                    )}
                  />
                </button>
              );
            })}
          </div>

          <Link
            to="/coach"
            onPointerEnter={preloadCoachRoute}
            onFocus={preloadCoachRoute}
            onTouchStart={preloadCoachRoute}
            className="min-h-[44px] px-2 inline-flex items-center font-mono text-[11px] font-semibold text-amber-300 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md"
          >
            {CONFIG.cohort.heroPillLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { openModal, trackUrl } = useAppContext();

  useEffect(() => {
    if (isSlowConnection()) return;
    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const win = window as IdleWindow;
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(
        () => {
          void preloadCoachRoute();
        },
        { timeout: 2500 },
      );
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(() => {
      void preloadCoachRoute();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="w-full">
      <SEO route="home" />

      {/* Hero Section — Balanced 2-Column Editorial Split + Above-the-Fold Ecosystem Routing */}
      <section className="relative overflow-hidden border-b border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#050507] pt-[calc(4.75rem+var(--safe-top))] pb-10 sm:pt-[calc(6rem+var(--safe-top))] sm:pb-14 px-4 sm:px-6">
        <div
          aria-hidden="true"
          className="hq-arch-grid pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.22]"
        />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                {/* Tri-Discipline Architectural Signal Bar */}
                <div className="inline-flex max-w-full items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs tracking-tight sm:tracking-normal font-mono text-zinc-500 dark:text-zinc-400 mb-2.5 sm:mb-4 tabular-nums">
                  <span className="inline-flex items-center gap-[3px] sm:gap-1 shrink-0" aria-hidden="true">
                    <span className="w-2 sm:w-3.5 h-[2px] rounded-full bg-[#f4792f]" />
                    <span className="w-2 sm:w-3.5 h-[2px] rounded-full bg-[#3b82f6]" />
                    <span className="w-2 sm:w-3.5 h-[2px] rounded-full bg-[#a855f7]" />
                  </span>
                  <span className="min-w-0 truncate whitespace-nowrap">
                    Denver, CO · Est. 2009 · {maxActiveCountries} countries · {maxActiveCities} cities
                  </span>
                </div>

                <h1 className="font-display text-[2.125rem] sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight leading-[1.03] text-zinc-950 dark:text-white mb-2.5 sm:mb-5">
                  Move better in the real world.
                </h1>

                <p className="text-sm sm:text-lg leading-snug sm:leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-xl mb-4 sm:mb-7">
                  Principle-based parkour coaching, accredited mentorship, and open global progression
                  platforms built for athletes and coaches.
                </p>

                <div className="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 mb-3.5 sm:mb-6">
                  <a
                    href={trackUrl(CONFIG.skoolLink, { placement: 'hero_skool' })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 min-h-[44px] sm:min-h-[48px] px-3 sm:px-7 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-xs sm:text-sm hover:opacity-90 active:scale-[0.98] transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span className="sm:hidden">Join Skool</span>
                    <span className="hidden sm:inline">{CONFIG.cta}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                  </a>

                  <Link
                    to="/coach"
                    onPointerEnter={preloadCoachRoute}
                    onFocus={preloadCoachRoute}
                    onTouchStart={preloadCoachRoute}
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 min-h-[44px] sm:min-h-[48px] px-3 sm:px-6 rounded-xl border border-zinc-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.03] text-zinc-950 dark:text-white font-semibold text-xs sm:text-sm hover:bg-zinc-100 dark:hover:bg-white/[0.08] active:scale-[0.98] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span>Coach Mentorship</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Above-the-Fold Sister App Quick Launch Strip (>= 44px touch height) */}
              <div className="pt-2.5 sm:pt-4 border-t border-zinc-200/80 dark:border-white/[0.07]">
                <div className="flex items-center justify-between sm:justify-start sm:flex-wrap gap-x-2 sm:gap-x-3 gap-y-1 text-[11px] sm:text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  <a
                    href={trackUrl(CONFIG.links.apw, { includeTheme: true, placement: 'hero_strip_apw' })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span
                      className="w-2 sm:w-2.5 h-[2px] bg-zinc-950 dark:bg-white shrink-0"
                      aria-hidden="true"
                    />
                    <span className="sm:hidden">APW</span>
                    <span className="hidden sm:inline">Apex Parkour World</span>
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-60 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  </a>
                  <span aria-hidden="true" className="hidden sm:inline text-zinc-300 dark:text-zinc-700">
                    ·
                  </span>
                  <a
                    href={trackUrl(CONFIG.links.speedRun, { includeTheme: true, placement: 'hero_strip_speed' })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span className="w-2 sm:w-2.5 h-[2px] bg-[#f4792f] shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">Speed</span>
                    <span className="hidden sm:inline">Apex Speed Run</span>
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-60 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  </a>
                  <span aria-hidden="true" className="hidden sm:inline text-zinc-300 dark:text-zinc-700">
                    ·
                  </span>
                  <a
                    href={trackUrl(CONFIG.links.skillRun, { includeTheme: true, placement: 'hero_strip_skill' })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span className="w-2 sm:w-2.5 h-[2px] bg-[#3b82f6] shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">Skill</span>
                    <span className="hidden sm:inline">Apex Skill Run</span>
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-60 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Double-Buffered Authentic Apex Movement Footage Reel */}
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

      {/* Section 1: The Connected Apex Web Apps (Deep-Link Launchpads + Global Mission Strip) */}
      <section
        id="ecosystem"
        className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-[calc(5rem+var(--safe-top))]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 mb-2 tabular-nums">
                Apex Network{syncedDateLabel ? ` · Synced ${syncedDateLabel}` : ''}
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
                className={project.featured ? 'md:col-span-2' : undefined}
              />
            ))}
          </div>

          {/* Shared 4-Metric Network Mission Strip (100 · 1K · 1K · 10K) */}
          <div className="mt-8 sm:mt-10 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div className="font-display text-sm sm:text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                Global Parkour Mission
              </div>
              <div className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                Target: 100 countries · 1K players · 1K spots · 10K clips
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
              {MISSION_METRICS.map((m) => {
                const pct = Math.max(3, Math.min(100, Math.round((m.current / m.target) * 100)));
                return (
                  <a
                    key={m.label}
                    href={trackUrl(CONFIG.links.apw, {
                      path: m.path,
                      includeTheme: true,
                      placement: `mission_${m.label.toLowerCase().replace(/\s+/g, '_')}`,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block rounded-xl p-3 border border-transparent hover:border-zinc-200 dark:hover:border-white/[0.08] hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors">
                        {m.label}
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-zinc-950 dark:text-white">
                        {m.current.toLocaleString('en-US')}
                        <span className="text-zinc-400 dark:text-zinc-600 font-normal">
                          {' '}
                          / {m.targetLabel}
                        </span>
                      </span>
                    </div>
                    <div
                      className="h-1.5 w-full rounded-full bg-zinc-200/80 dark:bg-white/[0.08] overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className={cn('h-full rounded-full transition-opacity', m.barClass)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: How the Ecosystem Connects (4-Stage Pathway) */}
      <section
        id="pathway"
        className="py-16 sm:py-20 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.015] scroll-mt-[calc(5rem+var(--safe-top))]"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px border border-zinc-200 dark:border-white/[0.08] rounded-2xl overflow-hidden bg-zinc-200 dark:bg-white/[0.08]">
            {ECOSYSTEM_PATHWAY.map((item) => {
              if (item.links && item.links.length > 0) {
                return (
                  <div
                    key={item.step}
                    className="p-6 flex flex-col justify-between bg-white dark:bg-[#09090b]"
                  >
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
                    <div className="mt-6 pt-3 border-t border-zinc-200/70 dark:border-white/[0.06] flex flex-wrap items-center gap-x-4 gap-y-1">
                      {item.links.map((sub) => {
                        const subClasses =
                          'group/sub inline-flex items-center gap-1.5 min-h-[44px] text-xs font-display font-bold uppercase tracking-wider text-zinc-950 dark:text-white hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white rounded-md';
                        const subInner = (
                          <>
                            <span
                              className={cn('w-2 h-[2px] shrink-0', ACCENT_LINE[sub.accent])}
                              aria-hidden="true"
                            />
                            <span>{sub.label}</span>
                            {sub.internal ? (
                              <ArrowRight
                                className="w-3.5 h-3.5 text-zinc-400 group-hover/sub:text-zinc-950 dark:group-hover/sub:text-white transition-colors shrink-0"
                                strokeWidth={2.5}
                                aria-hidden="true"
                              />
                            ) : (
                              <ArrowUpRight
                                className="w-3.5 h-3.5 text-zinc-400 group-hover/sub:text-zinc-950 dark:group-hover/sub:text-white transition-colors shrink-0"
                                strokeWidth={2.5}
                                aria-hidden="true"
                              />
                            )}
                          </>
                        );
                        return sub.internal ? (
                          <Link
                            key={sub.label}
                            to={sub.href}
                            onPointerEnter={sub.href === '/coach' ? preloadCoachRoute : undefined}
                            onFocus={sub.href === '/coach' ? preloadCoachRoute : undefined}
                            onTouchStart={sub.href === '/coach' ? preloadCoachRoute : undefined}
                            className={subClasses}
                          >
                            {subInner}
                          </Link>
                        ) : (
                          <a
                            key={sub.label}
                            href={trackUrl(sub.href, {
                              includeTheme: sub.supportsThemeParam,
                              placement: `pathway_${item.step}_${sub.label.toLowerCase().replace(/\s+/g, '_')}`,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={subClasses}
                          >
                            {subInner}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              const targetHref = item.href ?? '/';
              const resolvedHref = item.internal
                ? targetHref
                : trackUrl(targetHref, {
                    includeTheme: item.supportsThemeParam,
                    placement: `pathway_${item.step}`,
                  });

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
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    ) : (
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors shrink-0"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </>
              );

              const stepClasses =
                'group p-6 flex flex-col justify-between bg-white dark:bg-[#09090b] hover:bg-zinc-50 dark:hover:bg-[#111114] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white';

              return item.internal ? (
                <Link
                  key={item.step}
                  to={targetHref}
                  onPointerEnter={targetHref === '/coach' ? preloadCoachRoute : undefined}
                  onFocus={targetHref === '/coach' ? preloadCoachRoute : undefined}
                  onTouchStart={targetHref === '/coach' ? preloadCoachRoute : undefined}
                  className={stepClasses}
                >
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
        className="py-16 sm:py-24 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/[0.08] scroll-mt-[calc(5rem+var(--safe-top))]"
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
              <CoreProjectCard key={project.id} project={project} />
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

          <div className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] divide-y divide-zinc-200 dark:divide-white/[0.08] overflow-hidden">
            {PORTFOLIO_RESOURCES.map((item) => (
              <a
                key={item.title}
                href={trackUrl(item.href, {
                  placement: `resource_${item.meta.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="group py-5 px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-white/[0.025] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {item.meta}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{item.subtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white shrink-0">
                  {item.ctaLabel}
                  <ArrowUpRight
                    className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-[color,transform]"
                    aria-hidden="true"
                  />
                </span>
              </a>
            ))}

            <button
              type="button"
              onClick={() => openModal('inquiries')}
              className="group w-full text-left py-5 px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-white/[0.025] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                    Projects, Media, &amp; Partnerships
                  </h3>
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    Stunts · Events · Sponsorships · Press
                  </span>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Direct routing for commercial projects, course sponsorships, facility events, and
                  mentorship calls.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white shrink-0">
                Route Inquiry
                <ArrowRight
                  className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 transition-[color,transform]"
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
