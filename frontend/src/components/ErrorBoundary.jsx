import React from 'react';
import { Button } from './ui';
import { AlertTriangle } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-xl border border-red-100 dark:border-red-900/30 text-center space-y-6">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Something went wrong</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                We apologize, but an unexpected error occurred while rendering this page.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg text-left overflow-auto border border-gray-100 dark:border-slate-800">
              <p className="text-xs font-mono text-red-500 dark:text-red-400 truncate">
                {this.state.error?.toString()}
              </p>
            </div>
            <Button 
              variant="primary" 
              className="w-full"
              onClick={() => window.location.href = '/'}
            >
              Return Home
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
