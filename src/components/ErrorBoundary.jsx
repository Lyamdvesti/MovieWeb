import React from 'react';

/**
 * App-level error boundary. Catches render/runtime errors anywhere in the tree
 * and shows a graceful fallback instead of a blank white screen.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // In production this is where you'd forward to an error-reporting service.
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('Uncaught error:', error, info);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-dark-bg text-white text-center">
          <div className="max-w-md">
            <p className="text-7xl mb-6">🛰️</p>
            <h1 className="text-2xl font-display font-bold mb-3">Something went wrong</h1>
            <p className="text-white/50 mb-8 text-sm leading-relaxed">
              An unexpected error knocked us out of orbit. Try reloading — if it
              keeps happening, please come back a little later.
            </p>
            <button
              onClick={this.handleReset}
              className="btn-primary px-8 py-3.5 mx-auto"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
