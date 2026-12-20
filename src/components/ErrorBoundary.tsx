import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#141311] flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-[#E5E1D8] bg-white p-8">
            <div className="flex items-center gap-2 text-[#8C2D2D] mb-4">
              <AlertCircle className="w-5 h-5" />
              <h2 className="font-display text-xl font-semibold">
                Something interrupted the stage
              </h2>
            </div>
            <p className="text-sm text-[#525049] leading-relaxed mb-6">
              {this.state.message.startsWith('{')
                ? 'A cloud database request failed. Please verify your sign-in status or refresh.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#141311] text-[#FAF9F6] hover:bg-[#2A2825] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
