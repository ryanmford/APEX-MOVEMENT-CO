import { useCallback, useEffect, useRef, useState } from 'react';
import { shareOrCopyUrl, type ShareOrCopyOutcome } from '../lib/urls';

export type ShareActionStatus = 'idle' | 'copied' | 'shared' | 'failed';

/**
 * Shared transient feedback state (`'idle' | 'copied' | 'shared' | 'failed'`)
 * for Web Share + Clipboard actions with automatic unmount timer cleanup.
 */
export function useShareAction(resetDelayMs = 1800) {
  const [status, setStatus] = useState<ShareActionStatus>('idle');
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const setFeedback = useCallback(
    (next: ShareActionStatus) => {
      clearTimer();
      setStatus(next);
      if (next !== 'idle' && typeof window !== 'undefined') {
        timerRef.current = window.setTimeout(() => {
          setStatus('idle');
          timerRef.current = null;
        }, resetDelayMs);
      }
    },
    [clearTimer, resetDelayMs],
  );

  const reset = useCallback(() => {
    clearTimer();
    setStatus('idle');
  }, [clearTimer]);

  const triggerShare = useCallback(
    async (options: {
      title: string;
      url: string;
      preferNativeShare?: boolean;
      syncFirst?: boolean;
    }): Promise<ShareOrCopyOutcome> => {
      const outcome = await shareOrCopyUrl(options);
      if (outcome === 'shared' || outcome === 'copied' || outcome === 'failed') {
        setFeedback(outcome);
      }
      return outcome;
    },
    [setFeedback],
  );

  return {
    status,
    setFeedback,
    reset,
    triggerShare,
  };
}
