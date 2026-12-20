import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '../ui/GlassPrimitives';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let message = error.message || 'An unexpected application error occurred.';
    try {
      const parsed = JSON.parse(message);
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#080808] p-6 text-white">
          <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#111111] p-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold text-white">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {this.state.message}
            </p>
            <div className="mt-6 flex justify-center">
              <Button
                variant="primary"
                size="sm"
                onClick={() => window.location.reload()}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reload Application
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
