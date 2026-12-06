let coachChunkPromise: Promise<unknown> | null = null;

/**
 * Idempotent chunk preloader for `/coach` so hover/touch/focus or idle warm-up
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
