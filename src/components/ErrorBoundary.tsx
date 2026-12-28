import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught UI error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F5F1E8] px-6 text-[#11100E]">
          <div className="max-w-md border border-[#D8D0C0] bg-[#FBF9F4] p-8">
            <p className="font-mono text-xs tracking-wide text-[#8E6614]">SIN CUT</p>
            <h1 className="mt-2 font-display text-3xl font-semibold">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#585247]">
              {this.state.message.startsWith('{')
                ? 'Unable to reach the booking service right now. Please refresh or message Selbol directly on WhatsApp.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 min-h-[44px] bg-[#11100E] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#B5841F] hover:text-[#11100E]"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
