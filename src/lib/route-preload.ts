let coachChunkPromise: Promise<unknown> | null = null;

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
 * Idempotent chunk preloader for `/coach` so cold-boot, hover/touch/focus, or idle warm-up
 * eliminates Suspense loading flashes on client navigation.
 */
export function preloadCoachRoute(): Promise<unknown> {
  if (!coachChunkPromise) {
    coachChunkPromise = import('../pages/Coach').catch((err) => {
      coachChunkPromise = null;
      return err;
    });
  }
  return coachChunkPromise;
}
