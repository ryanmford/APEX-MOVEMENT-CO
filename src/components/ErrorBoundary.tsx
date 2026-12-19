import React from 'react';
import { AlertCircle, Home, RotateCcw } from 'lucide-react';
import { cn } from '../lib/apex-utils';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string;
  fullScreen?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, message: '' });
    }
  }

  private isChunkLoadError(): boolean {
    return /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk/i.test(
      this.state.message,
    );
  }

  render() {
    if (this.state.hasError) {
      const isChunkError = this.isChunkLoadError();
      const useReload = isChunkError || Boolean(this.props.fullScreen);
      return (
        <div
          className={cn(
            'flex flex-col items-center justify-center text-center py-20 px-6',
            this.props.fullScreen
              ? 'min-h-[100dvh] bg-[#fafafa] dark:bg-[#030303] text-zinc-950 dark:text-white font-sans antialiased'
              : 'min-h-[60vh]',
          )}
        >
          <div className="w-full max-w-sm p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              {isChunkError ? 'Connection interrupted' : 'View failed to render'}
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {this.state.message}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (useReload && typeof window !== 'undefined') {
                    window.location.reload();
                  } else {
                    this.setState({ hasError: false, message: '' });
                  }
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-display font-bold uppercase tracking-wider bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>{useReload ? 'Reload' : 'Retry'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  if (typeof window !== 'undefined') {
                    window.location.href = '/';
                  }
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-white/15 text-xs font-display font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <Home className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>Return Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
