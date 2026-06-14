import { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    // Log to console for now — could be wired to Sentry/Crashlytics later
    console.error('RUVA Error:', error, errorInfo);
    try {
      const errors = JSON.parse(localStorage.getItem('ruva_error_log') || '[]');
      errors.push({ message: error.message, stack: error.stack, time: Date.now() });
      localStorage.setItem('ruva_error_log', JSON.stringify(errors.slice(-20)));
    } catch {}
  }

  handleReload = () => {
    this.setState({ hasError: false, error: undefined });
  };

  handleResetData = () => {
    if (!confirm('This will reset all RUVA data. Continue?')) return;
    Object.keys(localStorage).filter(k => k.startsWith('ruva_')).forEach(k => localStorage.removeItem(k));
    location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 mx-auto mb-3 flex items-center justify-center">
              <AlertTriangle size={28}/>
            </div>
            <h2 className="text-xl font-extrabold text-[#0F172A] mb-2">Something went wrong</h2>
            <p className="text-sm text-slate-600 mb-4">
              The app hit an unexpected error. Your data is safe (saved locally).
            </p>
            {this.state.error && (
              <div className="bg-slate-50 rounded-xl p-3 text-left mb-4 max-h-32 overflow-y-auto">
                <div className="text-[10px] text-slate-500 font-mono break-all">{this.state.error.message}</div>
              </div>
            )}
            <div className="space-y-2">
              <button onClick={this.handleReload} className="w-full py-3 rounded-xl bg-[#0F172A] text-white font-bold flex items-center justify-center gap-2">
                <RefreshCw size={16}/> Try Again
              </button>
              <button onClick={this.handleResetData} className="w-full py-2 text-rose-600 text-xs font-semibold">
                Reset all data (last resort)
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
