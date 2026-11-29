import React, { useRef } from 'react';
import { X } from 'lucide-react';
import { useModalBehavior } from '../hooks/useModalBehavior';
import { cn } from '../lib/apex-utils';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function ModalShell({
  isOpen,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalShellProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  useModalBehavior(isOpen, onClose, panelRef);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[500] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-xs cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={cn(
          'hq-dialog-in relative w-full rounded-2xl border border-zinc-200 dark:border-white/12 bg-white dark:bg-[#09090b] text-zinc-950 dark:text-white shadow-2xl overflow-hidden flex flex-col max-h-[85dvh] focus:outline-none',
          maxWidthClass,
        )}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-zinc-200 dark:border-white/10 shrink-0">
          <h2 className="font-display text-base font-bold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </div>
    </div>
  );
}
