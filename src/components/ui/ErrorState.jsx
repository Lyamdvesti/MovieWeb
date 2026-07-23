import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Graceful inline fallback for a failed data fetch (TMDB down, rate-limited,
 * network error, or a resource that no longer exists).
 */
export default function ErrorState({
  title = 'Unable to load',
  message = 'We couldn’t reach the movie service. Please check your connection and try again.',
  onRetry,
  fullScreen = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-4 ${
        fullScreen ? 'min-h-screen' : 'py-24'
      }`}
    >
      <p className="text-6xl mb-6">📡</p>
      <h2 className="text-xl md:text-2xl font-display font-bold dark:text-white text-dark-bg mb-2">
        {title}
      </h2>
      <p className="dark:text-white/50 text-dark-bg/50 text-sm max-w-md mb-8 leading-relaxed">
        {message}
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        {onRetry && (
          <button onClick={onRetry} className="btn-primary px-8 py-3.5">
            Try Again
          </button>
        )}
        <Link to="/" className="btn-secondary px-8 py-3.5">
          Go Home
        </Link>
      </div>
    </div>
  );
}
