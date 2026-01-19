import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error boundary to catch React rendering errors
 */
export class AppErrorBoundary extends Component<Props, State> {
  // Fix: Initial state definition for class components
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  constructor(props: Props) {
    super(props);
  }

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[AppErrorBoundary] Caught error:', error);
    // Fix: line 36 - correctly access setState on class instance
    this.setState({ errorInfo });
  }

  private handleReset = (): void => {
    try {
      localStorage.removeItem('coachcore:playbook');
      sessionStorage.clear();
    } catch (e) {
      // ignore
    }
    window.location.reload();
  };

  public render(): ReactNode {
    // Fix: line 52 - correctly access state and props from this
    const { hasError, error } = this.state;
    const { fallback, children } = this.props;

    if (hasError) {
      if (fallback) {
        return fallback;
      }

      return (
        <div style={{
          padding: '40px',
          backgroundColor: '#0D0D0F',
          color: '#ef4444',
          borderRadius: '16px',
          margin: '40px auto',
          maxWidth: '500px',
          fontFamily: 'system-ui, sans-serif',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          textAlign: 'center',
        }}>
          <h2 style={{ margin: '0 0 10px 0', color: '#fff' }}>System Halted</h2>
          <p style={{ color: '#A1A1AA', marginBottom: '25px' }}>
            Coach Core encountered a coordinate or rendering failure.
          </p>
          <button
            onClick={this.handleReset}
            style={{
              padding: '12px 24px',
              backgroundColor: '#22D3EE',
              color: '#0D0D0F',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Reset System State
          </button>
          {error && <p style={{ marginTop: '20px', fontSize: '10px', opacity: 0.5 }}>{error.message}</p>}
        </div>
      );
    }

    return children;
  }
}

export default AppErrorBoundary;