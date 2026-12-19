import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Share, X } from 'lucide-react';
import { useModalBehavior } from '../hooks/useModalBehavior';
import { useSwipeSheet } from '../hooks/useSwipeSheet';
import { cn, shareOrCopyUrl } from '../lib/apex-utils';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  shareUrl?: string;
  preventDismiss?: boolean;
  onPreventedDismiss?: () => void;
}

export function ModalShell({
  isOpen,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-lg',
  shareUrl,
  preventDismiss = false,
  onPreventedDismiss,
}: ModalShellProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [shareFeedback, setShareFeedback] = useState<'shared' | 'copied' | null>(null);

  useModalBehavior(isOpen, onClose, panelRef, { preventDismiss, onPreventedDismiss });

  const swipeHandlers = useSwipeSheet({
    enabled: isOpen && !preventDismiss,
    panelRef,
    backdropRef,
    scrollRef,
    onDismiss: onClose,
  });

  useEffect(() => {
    if (!shareFeedback) return;
    const timer = window.setTimeout(() => setShareFeedback(null), 1800);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  const handleShareLink = useCallback(async () => {
    if (!shareUrl) return;
    const result = await shareOrCopyUrl({ title: `${title} — Apex Movement`, url: shareUrl });
    if (result) {
      setShareFeedback(result);
    }
  }, [shareUrl, title]);

  if (!isOpen) return null;

  const feedbackLabel = shareFeedback === 'shared' ? 'Shared' : 'Copied';

  const modalNode = (
    <div
      className="fixed inset-0 z-[500] flex items-end sm:items-center justify-center p-0 sm:p-6 text-zinc-950 dark:text-white"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-black/65 sm:backdrop-blur-xs cursor-pointer touch-none"
        onClick={preventDismiss ? onPreventedDismiss : onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        {...swipeHandlers}
        className={cn(
          'hq-dialog-in relative w-full rounded-t-2xl sm:rounded-2xl border-t sm:border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] text-zinc-950 dark:text-white shadow-2xl overflow-hidden flex flex-col max-h-[88dvh] sm:max-h-[85dvh] focus:outline-none',
          maxWidthClass,
        )}
      >
        {/* Mobile swipe-down grab handle */}
        <div
          data-swipe-handle="true"
          className="sm:hidden flex items-center justify-center pt-2.5 pb-1 shrink-0 touch-none"
          aria-hidden="true"
        >
          <span className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        <div
          data-swipe-handle="true"
          className="flex items-center justify-between gap-3 px-5 py-3 sm:py-3.5 border-b border-zinc-200 dark:border-white/[0.08] shrink-0 touch-none sm:touch-auto"
        >
          <h2 id={titleId} className="font-display text-base font-bold tracking-tight truncate">
            {title}
          </h2>
          <div className="flex items-center gap-1 shrink-0">
            {shareUrl && (
              <button
                type="button"
                onClick={handleShareLink}
                aria-label={
                  shareFeedback ? `Link ${feedbackLabel.toLowerCase()}` : `Share or copy link to ${title}`
                }
                className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                {shareFeedback ? (
                  <>
                    <Check
                      className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {feedbackLabel}
                    </span>
                  </>
                ) : (
                  <Share className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                )}
              </button>
            )}
            <span className="sr-only" role="status" aria-live="polite">
              {shareFeedback
                ? shareFeedback === 'shared'
                  ? 'Link shared.'
                  : 'Direct link copied to clipboard.'
                : ''}
            </span>
            <button
              type="button"
              onClick={preventDismiss ? undefined : onClose}
              disabled={preventDismiss}
              aria-label={`Close ${title}`}
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <X className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="p-5 sm:p-6 pb-[calc(1.5rem+var(--safe-bottom))] sm:pb-6 overflow-y-auto overscroll-contain"
        >
          {children}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}
