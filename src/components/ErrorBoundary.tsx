import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      const isAr = document.documentElement.lang === 'ar';
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50" dir={isAr ? 'rtl' : 'ltr'}>
          <div className="text-center p-8 max-w-md">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">
              {isAr ? 'حدث خطأ ما' : 'Something went wrong'}
            </h1>
            <p className="text-gray-600 mb-6">
              {isAr
                ? 'حدث خطأ غير متوقع. يرجى محاولة تحديث الصفحة.'
                : 'An unexpected error occurred. Please try refreshing the page.'}
            </p>
            {import.meta.env.DEV && this.state.error && (
              <pre className="text-left text-xs text-red-600 bg-red-50 p-4 rounded mb-6 overflow-auto max-h-40">
                {this.state.error.message}
                {'\n'}
                {this.state.error.stack}
              </pre>
            )}
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
              >
                {isAr ? 'تحديث الصفحة' : 'Refresh Page'}
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                {isAr ? 'الرئيسية' : 'Go Home'}
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
