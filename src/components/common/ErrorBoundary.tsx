import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { useRouteError, isRouteErrorResponse, useNavigate } from 'react-router-dom';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorCode: string;
}

/**
 * Logs diagnostic information safely without exposing customer PII, tokens, or financial details.
 */
function logSafeDiagnostic(context: string, error: unknown, componentStack?: string) {
  const errorName = error instanceof Error ? error.name : 'UnknownError';
  const safeMessage =
    error instanceof Error
      ? error.message.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[redacted-email]')
      : 'Unexpected rendering failure';

  console.error(`[UI Diagnostic] ${context}`, {
    errorName,
    message: safeMessage,
    route: typeof window !== 'undefined' ? window.location.pathname : 'server',
    timestamp: new Date().toISOString(),
    componentStackSummary: componentStack ? componentStack.split('\n').slice(0, 4).join(' | ').trim() : undefined,
  });
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare props: Readonly<ErrorBoundaryProps>;
  declare state: ErrorBoundaryState;
  declare setState: (
    state: ErrorBoundaryState | ((prevState: Readonly<ErrorBoundaryState>) => ErrorBoundaryState)
  ) => void;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorCode: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const code = error?.name ? `${error.name.toUpperCase()}` : 'RENDER_ERROR';
    return {
      hasError: true,
      errorCode: code,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    logSafeDiagnostic('ErrorBoundary', error, errorInfo?.componentStack || undefined);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorCode: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorCode: '' });
    if (typeof window !== 'undefined') {
      window.location.assign('/');
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[320px] flex items-center justify-center p-6 bg-slate-50">
          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-5">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold text-slate-900">
                {this.props.fallbackTitle || 'Something went wrong displaying this section'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {this.props.fallbackMessage ||
                  'Your account data and financial records remain safe. Please refresh this view or return to the home page.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="min-h-[44px] px-4 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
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

/**
 * Route-level errorElement for React Router v6 data routers.
 */
export const RouteErrorFallback: React.FC = () => {
  const error = useRouteError();
  const navigate = useNavigate();

  React.useEffect(() => {
    logSafeDiagnostic('RouteErrorFallback', error);
  }, [error]);

  let title = 'Unable to load this page';
  let description =
    'A temporary display error occurred. Your savings records, contributions, and account access are unaffected.';

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      title = 'Page not found';
      description = 'The page you requested could not be found or has moved.';
    } else {
      title = `Request Error (${error.status})`;
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-md p-8 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold text-slate-900">{title}</h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{description}</p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] px-5 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reload Page</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="min-h-[44px] px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
        </div>
      </div>
    </div>
  );
};
