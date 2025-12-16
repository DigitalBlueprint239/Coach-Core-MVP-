import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class AppErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: any): Partial<State> {
    // Normalize error to an Error object if possible
    const normalizedError = error instanceof Error 
      ? error 
      : new Error(typeof error === 'string' ? error : JSON.stringify(error));
      
    return { hasError: true, error: normalizedError };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("🚨 CRITICAL APP CRASH 🚨");
    console.error("Error Message:", error.message);
    console.error("Full Error:", error);
    console.error("Component Stack:", errorInfo.componentStack);
    
    this.setState({ errorInfo });
  }

  handleReset = () => {
    // Clear all storage to remove potentially corrupted state
    try {
      localStorage.clear();
      sessionStorage.clear();
      console.log("Storage cleared successfully.");
    } catch (e) {
      console.warn("Failed to clear storage", e);
    }
    // Hard reload to reset memory
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0F1419] text-white p-4 font-sans">
          <div className="max-w-md w-full bg-[#1F2937] p-8 rounded-xl border border-gray-700 shadow-2xl text-center">
            <div className="mx-auto w-12 h-12 bg-red-900/30 rounded-full flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            
            <h1 className="text-xl font-bold text-white mb-2">Coach Core Crashed</h1>
            <p className="text-gray-400 mb-6 text-sm">
              We encountered an unexpected error. Usually, resetting the app fixes this.
            </p>

            {this.state.error && (
              <div className="bg-black/40 p-3 rounded-lg text-left mb-6 overflow-auto max-h-48 border border-gray-800">
                <p className="text-xs text-gray-400 mb-1 font-bold">Error:</p>
                <code className="text-xs text-red-300 font-mono break-all block mb-3">
                  {this.state.error.toString()}
                </code>
                {this.state.errorInfo && (
                  <>
                    <p className="text-xs text-gray-400 mb-1 font-bold">Stack:</p>
                    <pre className="text-[10px] text-gray-500 font-mono overflow-auto max-h-20">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </>
                )}
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-lg font-bold transition-colors shadow-lg shadow-blue-900/20"
            >
              Reset App & Clear Data
            </button>
            
            <p className="mt-4 text-[10px] text-gray-600">
              This will clear your local unsaved changes and reload the page.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}