import type React from 'react';

let coachChunkPromise: Promise<React.ComponentType | null> | null = null;

const COACH_BOOT_PATHS = new Set(['/coach', '/apply', '/mentorship', '/certifications']);

/**
 * Normalizes an incoming pathname against Vite's `BASE_URL` and returns true
 * when cold boot lands directly on `/coach` or one of its static redirect aliases.
 */
export function shouldPreloadCoachOnBoot(pathname: string, baseUrl = '/'): boolean {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  let rel = pathname || '/';
  if (cleanBase && cleanBase !== '/' && rel.startsWith(cleanBase)) {
    rel = rel.slice(cleanBase.length) || '/';
  }
  const normalized = rel === '/' ? '/' : rel.replace(/\/+$/, '').toLowerCase();
  return COACH_BOOT_PATHS.has(normalized);
}

/**
 * Idempotent chunk preloader for `/coach` so cold-boot hydration, hover/touch/focus, or idle
 * warm-up resolves `<Coach />` without Suspense fallback flashes or hydration mismatches.
 */
export function preloadCoachRoute(): Promise<React.ComponentType | null> {
  if (!coachChunkPromise) {
    coachChunkPromise = import('../pages/Coach')
      .then((mod) => mod.default)
      .catch(() => {
        coachChunkPromise = null;
        return null;
      });
  }
  return coachChunkPromise;
}
