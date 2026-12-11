import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Erreur inattendue' };
  }

  componentDidCatch(error: Error) {
    console.error('TILMID ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          friendly = `Accès refusé ou erreur base de données (${parsed.operationType} · ${parsed.path ?? ''})`;
        }
      } catch {
        // Keep original message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F8FD] dark:bg-[#090E23] p-6">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#111936] p-6 border border-[#0D163D]/10 dark:border-white/10 shadow-sm text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#040FD9]/10 dark:bg-[#4F5BFF]/20 text-[#040FD9] dark:text-[#7A86FF] flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#0D163D] dark:text-[#F4F6FC] mb-2">
              Une erreur est survenue
            </h2>
            <p className="text-sm text-[#646B82] dark:text-slate-300 mb-6 break-words">
              {friendly}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90"
            >
              <RefreshCw className="w-4 h-4" />
              Recharger TILMID
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
