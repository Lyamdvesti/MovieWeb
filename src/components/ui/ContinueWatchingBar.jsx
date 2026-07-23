import React from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiPlay, HiX } from 'react-icons/hi';
import { getPosterUrl, FALLBACK_POSTER } from '../../config/tmdb';
import useWatchlistStore from '../../stores/watchlistStore';

export default function ContinueWatchingBar() {
  const continueWatching = useWatchlistStore((s) => s.continueWatching);
  const removeFromContinueWatching = useWatchlistStore((s) => s.removeFromContinueWatching);
  const current = continueWatching[0];

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25 }}
          className="fixed bottom-0 left-0 right-0 z-[70] p-3 md:p-4"
        >
          <div className="max-w-lg mx-auto glass rounded-2xl p-3 flex items-center gap-3 shadow-2xl border border-white/10">
            {/* Poster Thumbnail */}
            <img
              src={getPosterUrl(current.poster_path, 'w200') || FALLBACK_POSTER}
              alt={current.title}
              onError={(e) => { e.currentTarget.src = FALLBACK_POSTER; }}
              className="w-12 h-16 rounded-lg object-cover flex-shrink-0"
            />

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{current.title}</p>
              <div className="mt-1.5 w-full h-1 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gravity-gold transition-all duration-300"
                  style={{ width: `${(current.progress || 0) * 100}%` }}
                />
              </div>
              <p className="text-xs text-white/40 mt-1">
                {Math.round((current.progress || 0) * 100)}% watched
              </p>
            </div>

            {/* Play Button */}
            <Link
              to={`/player/${current.id}`}
              className="w-10 h-10 rounded-full bg-gravity-gold flex items-center justify-center flex-shrink-0 hover:bg-gravity-gold-400 transition-colors"
            >
              <HiPlay className="w-5 h-5 text-dark-bg ml-0.5" />
            </Link>

            {/* Close */}
            <button
              onClick={() => removeFromContinueWatching(current.id)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all flex-shrink-0"
              aria-label="Dismiss"
            >
              <HiX className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
