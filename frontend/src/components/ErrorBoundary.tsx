import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Global Error Boundary — catches render errors and shows a friendly
 * Arabic fallback instead of a white screen / crash.
 */
class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Structured error logging
    console.error('[ErrorBoundary] Uncaught error:', {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
    });
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          dir="rtl"
          className="min-h-screen flex items-center justify-center bg-gradient-to-bl from-orange-50 via-white to-amber-50 p-4"
        >
          <div className="w-full max-w-md text-center space-y-6">
            <div className="text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-800">
              حدث خطأ غير متوقع
            </h1>
            <p className="text-gray-500 text-sm leading-relaxed">
              نعتذر عن هذا الخطأ. يمكنك إعادة المحاولة أو تحديث الصفحة.
            </p>

            {import.meta.env.DEV && this.state.error && (
              <details className="text-left bg-gray-100 p-3 rounded-lg text-xs text-red-600 max-h-40 overflow-auto">
                <summary className="cursor-pointer font-medium text-gray-700 mb-1">
                  تفاصيل الخطأ (dev only)
                </summary>
                <pre className="whitespace-pre-wrap break-words mt-1">
                  {this.state.error.message}
                  {'\n\n'}
                  {this.state.error.stack}
                </pre>
              </details>
            )}

            <div className="flex gap-3 justify-center">
              <button
                onClick={this.handleRetry}
                className="px-6 py-2.5 bg-amber-700 text-white rounded-lg hover:bg-amber-800 transition-colors font-medium"
              >
                إعادة المحاولة
              </button>
              <button
                onClick={this.handleReload}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                تحديث الصفحة
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
