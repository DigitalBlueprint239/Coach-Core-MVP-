import React, { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary to catch React errors and prevent app crashes.
 * Particularly useful for catching state hydration errors.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ErrorBoundary] Caught error:", error);
    console.error("[ErrorBoundary] Error info:", errorInfo);
  }

  handleReset = () => {
    // Clear localStorage and reload
    try {
      localStorage.removeItem("coachcore:playbook");
      console.log("[ErrorBoundary] Cleared localStorage, reloading...");
      window.location.reload();
    } catch (e) {
      console.error("[ErrorBoundary] Failed to reset:", e);
    }
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided, otherwise use default
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div style={{
          padding: "40px",
          maxWidth: "600px",
          margin: "80px auto",
          fontFamily: "system-ui, -apple-system, sans-serif",
          textAlign: "center"
        }}>
          <h1 style={{ color: "#dc2626", marginBottom: "16px" }}>
            Something went wrong
          </h1>
          <p style={{ color: "#6b7280", marginBottom: "24px", lineHeight: "1.6" }}>
            The app encountered an error loading your saved data. This is usually caused by
            incompatible data from a previous version.
          </p>

          <div style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "8px",
            padding: "16px",
            marginBottom: "24px",
            textAlign: "left"
          }}>
            <h3 style={{ color: "#991b1b", fontSize: "14px", marginBottom: "8px", fontWeight: 600 }}>
              Error Details:
            </h3>
            <pre style={{
              fontSize: "12px",
              color: "#7f1d1d",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              margin: 0
            }}>
              {this.state.error?.message || "Unknown error"}
            </pre>
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
            <button
              onClick={this.handleReset}
              style={{
                background: "#dc2626",
                color: "white",
                border: "none",
                borderRadius: "6px",
                padding: "10px 20px",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer"
              }}
              onMouseOver={(e) => e.currentTarget.style.background = "#b91c1c"}
              onMouseOut={(e) => e.currentTarget.style.background = "#dc2626"}
            >
              Reset & Reload
            </button>

            <button
              onClick={() => window.location.reload()}
              style={{
                background: "#f3f4f6",
                color: "#374151",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                padding: "10px 20px",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer"
              }}
              onMouseOver={(e) => e.currentTarget.style.background = "#e5e7eb"}
              onMouseOut={(e) => e.currentTarget.style.background = "#f3f4f6"}
            >
              Try Again
            </button>
          </div>

          <p style={{
            fontSize: "12px",
            color: "#9ca3af",
            marginTop: "32px"
          }}>
            Note: Resetting will clear your saved plays and start fresh.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
