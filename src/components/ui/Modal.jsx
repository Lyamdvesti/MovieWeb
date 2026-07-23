import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HiX, HiPlay, HiStar } from 'react-icons/hi';
import { getPosterUrl, getBackdropUrl, GENRE_MAP } from '../../config/tmdb';
import useUIStore from '../../stores/uiStore';

export default function Modal() {
  const { isModalOpen, modalContent, closeModal } = useUIStore();

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    if (isModalOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isModalOpen, closeModal]);

  const movie = modalContent;

  return (
    <AnimatePresence>
      {isModalOpen && movie && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          onClick={closeModal}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl
              dark:bg-dark-card bg-light-surface border dark:border-white/10 border-black/10
              shadow-2xl scrollbar-thin"
          >
            {/* Backdrop Image */}
            <div className="relative h-64 md:h-80 overflow-hidden rounded-t-2xl">
              <img
                src={getBackdropUrl(movie.backdrop_path) || getPosterUrl(movie.poster_path)}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-card to-transparent" />
              
              {/* Close Button */}
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm
                  flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                aria-label="Close modal"
              >
                <HiX className="w-5 h-5" />
              </button>

              {/* Title overlay */}
              <div className="absolute bottom-4 left-6 right-6">
                <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
                  {movie.title}
                </h2>
              </div>
            </div>

            {/* Details */}
            <div className="p-6 space-y-4">
              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <HiStar className="w-4 h-4 text-gravity-gold" />
                  <span className="text-gravity-gold font-bold">{movie.vote_average?.toFixed(1)}</span>
                </div>
                <span className="dark:text-white/60 text-dark-bg/60">{movie.release_date?.split('-')[0]}</span>
                {movie.genre_ids?.slice(0, 3).map((id) => (
                  <span key={id} className="badge-gold text-xs">{GENRE_MAP[id]}</span>
                ))}
              </div>

              {/* Overview */}
              <p className="dark:text-white/70 text-dark-bg/70 text-sm leading-relaxed">
                {movie.overview || 'No description available.'}
              </p>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <Link
                  to={`/player/${movie.id}`}
                  onClick={closeModal}
                  className="btn-primary flex-1 justify-center"
                >
                  <HiPlay className="w-5 h-5" />
                  Play
                </Link>
                <Link
                  to={`/movie/${movie.id}`}
                  onClick={closeModal}
                  className="btn-secondary flex-1 justify-center"
                >
                  Details
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
