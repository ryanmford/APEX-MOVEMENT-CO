import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string;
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
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center py-20 px-6">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
            View failed to render
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => {
              if (isChunkError && typeof window !== 'undefined') {
                window.location.reload();
              } else {
                this.setState({ hasError: false, message: '' });
              }
            }}
            className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {isChunkError ? 'Reload' : 'Retry'}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
