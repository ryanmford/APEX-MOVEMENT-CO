import React, { useState, useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { HERO_CLIPS } from '../data';
import { useIsAnyModalOpen } from '../hooks/useModalBehavior';
import { cn, isSaveDataEnabled, isSlowConnection, prefersReducedMotion } from '../lib/apex-utils';

const emptySubscribe = () => () => {};

/**
 * Single-element hero video reel backed by local .webp posters:
 * - Starts deterministically on clip 0 so `<link rel="preload" href="/media/apex-hero-1.webp">`
 *   achieves 100% cold-load LCP hit rate; SSR renders only the poster (no MP4 fetch before LCP).
 * - Inverted z-stack (`<video>` at `z-[1] opacity-100` underneath `<img>` poster at `z-[2]`)
 *   prevents iOS Safari / `WKWebView` `opacity: 0` media-decoder deadlocks where `onPlaying` never fires.
 * - Enforces synchronous WebKit `muted`/`playsinline` DOM attributes on mount and pauses when
 *   out of view, hidden, or occluded by an open modal/drawer.
 */
export const HeroMediaReel = React.memo(function HeroMediaReel() {
  const isClientMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isAnyModalOpen = useIsAnyModalOpen();

  const [activeIndex, setActiveIndex] = useState(0);
  const [playingClipId, setPlayingClipId] = useState<string | null>(null);
  const [failedClipIds, setFailedClipIds] = useState<Record<string, true>>({});
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inViewRef = useRef(true);

  const reducedMotion = !isClientMounted
    ? false
    : (motionOverride ?? (prefersReducedMotion() || isSaveDataEnabled()));

  const activeClip = HERO_CLIPS[activeIndex] ?? HERO_CLIPS[0];
  const clipFailed = Boolean(failedClipIds[activeClip.id]);
  const shouldLoadVideo = isClientMounted && !reducedMotion && !clipFailed;
  const isPosterHidden = shouldLoadVideo && playingClipId === activeClip.id;

  const preferMetadataPreload =
    isClientMounted &&
    (isSlowConnection() ||
      (typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches));

  const syncPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const shouldPlay =
      shouldLoadVideo &&
      !isAnyModalOpen &&
      inViewRef.current &&
      (typeof document === 'undefined' || document.visibilityState === 'visible');

    if (shouldPlay) {
      video.defaultMuted = true;
      video.muted = true;
      video.playsInline = true;
      if (video.paused) {
        video.play()?.catch(() => {
          // Autoplay blocked; crisp local .webp poster remains visible at z-[2]
        });
      }
    } else if (!video.paused) {
      video.pause();
    }
  }, [isAnyModalOpen, shouldLoadVideo]);

  const setVideoNode = useCallback(
    (node: HTMLVideoElement | null) => {
      videoRef.current = node;
      if (!node) return;
      node.defaultMuted = true;
      node.muted = true;
      node.playsInline = true;
      node.setAttribute('muted', '');
      node.setAttribute('playsinline', '');
      node.setAttribute('webkit-playsinline', '');
    },
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    const mql =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const onMotionChange = (e: MediaQueryListEvent) => {
      const suppressed = e.matches || isSaveDataEnabled();
      setMotionOverride(suppressed);
      if (suppressed) {
        setPlayingClipId(null);
      }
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
    window.addEventListener('pageshow', syncPlayback);
    window.addEventListener('focus', syncPlayback);
    syncPlayback();

    return () => {
      observer?.disconnect();
      mql?.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', syncPlayback);
      window.removeEventListener('pageshow', syncPlayback);
      window.removeEventListener('focus', syncPlayback);
    };
  }, [activeClip.id, syncPlayback]);

  const handleClipError = useCallback((clipId: string) => {
    setFailedClipIds((prev) => (prev[clipId] ? prev : { ...prev, [clipId]: true }));
    setPlayingClipId((prev) => (prev === clipId ? null : prev));
  }, []);

  const handleEnded = useCallback(() => {
    if (HERO_CLIPS.length <= 1 || reducedMotion) return;
    setActiveIndex((prev) => (prev + 1) % HERO_CLIPS.length);
  }, [reducedMotion]);

  // Warm the next clip's local .webp poster once the current clip starts playing
  useEffect(() => {
    if (
      !isPosterHidden ||
      reducedMotion ||
      isSaveDataEnabled() ||
      HERO_CLIPS.length <= 1 ||
      typeof Image === 'undefined'
    ) {
      return;
    }
    const nextClip = HERO_CLIPS[(activeIndex + 1) % HERO_CLIPS.length];
    if (!nextClip) return;
    const preloader = new Image();
    preloader.decoding = 'async';
    preloader.src = nextClip.poster;
  }, [activeIndex, isPosterHidden, reducedMotion]);

  return (
    <div className="lg:col-span-5 flex justify-center lg:justify-end">
      <div
        ref={containerRef}
        className="relative w-full h-[250px] sm:h-auto sm:max-w-[330px] lg:max-w-[380px] sm:aspect-[4/5] rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-zinc-950"
      >
        {/* Video sits at z-[1] with permanent opacity-100 so iOS WebKit never throttles decoding */}
        {shouldLoadVideo && (
          <video
            key={activeClip.id}
            ref={setVideoNode}
            src={activeClip.mp4}
            poster={activeClip.poster}
            autoPlay
            muted
            playsInline
            preload={preferMetadataPreload ? 'metadata' : 'auto'}
            aria-label={activeClip.alt}
            onPlaying={() => setPlayingClipId(activeClip.id)}
            onEnded={handleEnded}
            onError={() => handleClipError(activeClip.id)}
            className="absolute inset-0 z-[1] w-full h-full object-cover object-[50%_35%] opacity-100"
          />
        )}

        {/* High-priority local .webp poster sits above video at z-[2] and fades out once playing */}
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
            'pointer-events-none absolute inset-0 z-[2] w-full h-full object-cover object-[50%_35%] transition-opacity duration-300',
            isPosterHidden ? 'opacity-0' : 'opacity-100',
          )}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 z-30 px-3 pb-2 pt-3 flex items-center justify-between gap-2">
          <div className="flex items-center" role="group" aria-label="Apex training footage clips">
            {HERO_CLIPS.map((clip, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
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
        </div>
      </div>
    </div>
  );
});
