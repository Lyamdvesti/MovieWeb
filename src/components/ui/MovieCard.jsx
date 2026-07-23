import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { HiPlay, HiPlus, HiCheck, HiStar } from 'react-icons/hi';
import { getPosterUrl, FALLBACK_POSTER } from '../../config/tmdb';
import useWatchlistStore from '../../stores/watchlistStore';
import useUIStore from '../../stores/uiStore';
import useAuthStore from '../../stores/authStore';

export default function MovieCard({ movie, index = 0, size = 'md' }) {
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const navigate = useNavigate();
  const addToWatchlist = useWatchlistStore((s) => s.addToWatchlist);
  const removeFromWatchlist = useWatchlistStore((s) => s.removeFromWatchlist);
  const isInWatchlist = useWatchlistStore((s) => s.isInWatchlist);
  const addToast = useUIStore((s) => s.addToast);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!movie) return null;

  const inWatchlist = isInWatchlist(movie.id);
  const year = movie.release_date?.split('-')[0] || '';
  const rating = movie.vote_average?.toFixed(1) || 'N/A';
  const posterSrc = imgError ? FALLBACK_POSTER : getPosterUrl(movie.poster_path, 'w500');

  const sizeClasses = {
    sm: 'w-[140px] md:w-[160px]',
    md: 'w-[170px] md:w-[200px]',
    lg: 'w-[200px] md:w-[240px]',
  };

  const handleWatchlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      addToast({ type: 'info', message: 'Sign in to save titles to your watchlist', title: 'Sign in required' });
      navigate(`/signin?next=${encodeURIComponent(`/movie/${movie.id}`)}`);
      return;
    }
    if (inWatchlist) {
      removeFromWatchlist(movie.id);
      addToast({ type: 'info', message: `Removed from watchlist` });
    } else {
      addToWatchlist(movie);
      addToast({ type: 'success', message: `Added to watchlist`, title: movie.title });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className={`flex-shrink-0 ${sizeClasses[size]}`}
    >
      <Link to={`/movie/${movie.id}`} className="block group">
        <div
          className="relative rounded-xl overflow-hidden movie-card-3d cursor-pointer"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Poster Image */}
          <div className="aspect-[2/3] w-full">
            <img
              src={posterSrc}
              alt={movie.title}
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </div>

          {/* Rating Badge */}
          <div className="absolute top-2 right-2 z-10">
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/70 backdrop-blur-sm border border-gravity-gold/30">
              <HiStar className="w-3 h-3 text-gravity-gold" />
              <span className="text-xs font-semibold text-gravity-gold">{rating}</span>
            </div>
          </div>

          {/* Hover Overlay */}
          <motion.div
            initial={false}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-3 pointer-events-none"
          >
            <div className="pointer-events-auto">
              {/* Play Button */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: isHovered ? 1 : 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <div className="w-12 h-12 rounded-full bg-gravity-gold flex items-center justify-center shadow-lg gold-glow">
                  <HiPlay className="w-6 h-6 text-dark-bg ml-0.5" />
                </div>
              </motion.div>

              {/* Bottom Info */}
              <p className="text-white text-sm font-semibold line-clamp-1 mb-1">{movie.title}</p>
              <div className="flex items-center justify-between">
                <span className="text-white/60 text-xs">{year}</span>
                <button
                  onClick={handleWatchlist}
                  className="w-7 h-7 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center hover:bg-gravity-gold/20 hover:border-gravity-gold/40 transition-all"
                  aria-label={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
                >
                  {inWatchlist ? (
                    <HiCheck className="w-4 h-4 text-gravity-gold" />
                  ) : (
                    <HiPlus className="w-4 h-4 text-white" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Title below card */}
        <div className="mt-2 px-1">
          <p className="text-sm font-medium dark:text-white/90 text-dark-bg line-clamp-1">{movie.title}</p>
          <p className="text-xs dark:text-white/40 text-dark-bg/50 mt-0.5">{year}</p>
        </div>
      </Link>
    </motion.div>
  );
}
