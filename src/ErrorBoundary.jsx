import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Uncaught application error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-recovery app-error" role="alert">
          <h1>Something went wrong</h1>
          <p>We couldn’t load this page. Reload the app to try again.</p>
          <button
            className="btn-submit"
            onClick={() => window.location.reload()}
            type="button"
          >
            Reload app
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}