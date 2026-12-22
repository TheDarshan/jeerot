import { Component, type ErrorInfo, type ReactNode } from 'react';
import { SITE_CONFIG } from '../config/site';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#F8F7F2] text-[#172033] flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full rounded-2xl border border-[#0F1E3D]/12 bg-white p-8 sticker-shadow-soft">
            <h1 className="font-display text-2xl font-bold text-[#0F1E3D]">
              Something went sideways.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#172033]/80">
              {SITE_CONFIG.brandName} ran into an unexpected hiccup. Reload the page to jump back
              in.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#2456E6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D47C4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2456E6]"
            >
              Reload page
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
