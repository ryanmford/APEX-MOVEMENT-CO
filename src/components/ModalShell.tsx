import React, { useCallback, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Check, Share, X } from 'lucide-react';
import { useModalBehavior } from '../hooks/useModalBehavior';
import { useShareAction } from '../hooks/useShareAction';
import { useSwipeSheet } from '../hooks/useSwipeSheet';
import { cn } from '../lib/apex-utils';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  shareUrl?: string;
}

export function ModalShell({
  isOpen,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-lg',
  shareUrl,
}: ModalShellProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const { status: shareStatus, reset: resetShareStatus, triggerShare } = useShareAction(1800);

  useModalBehavior(isOpen, onClose, panelRef);

  const swipeHandlers = useSwipeSheet({
    enabled: isOpen,
    panelRef,
    backdropRef,
    scrollRef,
    onDismiss: onClose,
  });

  useEffect(() => {
    if (!isOpen) {
      resetShareStatus();
    }
  }, [isOpen, resetShareStatus]);

  const handleShareLink = useCallback(async () => {
    if (!shareUrl) return;
    await triggerShare({ title: `${title} — Apex Movement`, url: shareUrl });
  }, [shareUrl, title, triggerShare]);

  if (!isOpen) return null;

  const hasFeedback = shareStatus !== 'idle';
  const isFailure = shareStatus === 'failed';
  const feedbackLabel =
    shareStatus === 'shared' ? 'Shared' : shareStatus === 'failed' ? 'Copy failed' : 'Copied';

  const modalNode = (
    <div
      className="fixed inset-0 z-[500] flex items-end sm:items-center justify-center p-0 sm:p-6 text-zinc-950 dark:text-white"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        ref={backdropRef}
        data-hq-no-page-zoom="true"
        className="absolute inset-0 bg-black/65 sm:backdrop-blur-xs cursor-pointer touch-none"
        onClick={onClose}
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
          data-hq-no-page-zoom="true"
          className="sm:hidden flex items-center justify-center pt-2.5 pb-1 shrink-0 touch-none"
          aria-hidden="true"
        >
          <span className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        <div
          data-swipe-handle="true"
          data-hq-no-page-zoom="true"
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
                  hasFeedback
                    ? isFailure
                      ? 'Unable to copy link'
                      : `Link ${feedbackLabel.toLowerCase()}`
                    : `Share or copy link to ${title}`
                }
                className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                {hasFeedback ? (
                  isFailure ? (
                    <>
                      <AlertTriangle
                        className="w-4 h-4 text-amber-600 dark:text-amber-400"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        {feedbackLabel}
                      </span>
                    </>
                  ) : (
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
                  )
                ) : (
                  <Share className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                )}
              </button>
            )}
            <span className="sr-only" role="status" aria-live="polite">
              {shareStatus === 'shared'
                ? 'Link shared.'
                : shareStatus === 'copied'
                  ? 'Direct link copied to clipboard.'
                  : shareStatus === 'failed'
                    ? 'Unable to copy link.'
                    : ''}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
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
