import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiPlay, HiInformationCircle, HiStar, HiClock } from 'react-icons/hi';
import { getBackdropUrl, FALLBACK_BACKDROP, GENRE_MAP } from '../../config/tmdb';
import { getMovieVideos, getTrailerKey } from '../../services/tmdbApi';
import { SkeletonHero } from './Skeleton';

export default function HeroSection({ movie, isLoading }) {
  const [trailerKey, setTrailerKey] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    if (!movie?.id) return;
    let cancelled = false;
    getMovieVideos(movie.id).then((data) => {
      if (cancelled) return;
      const key = getTrailerKey(data);
      if (key) {
        setTrailerKey(key);
        // Delay showing trailer for dramatic effect
        setTimeout(() => { if (!cancelled) setShowTrailer(true); }, 2000);
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [movie?.id]);

  // Only show the loading skeleton while actually loading. If loading has
  // finished but there's no movie (e.g. the trending request failed), fall
  // back to a static branded hero instead of spinning forever.
  if (isLoading) return <SkeletonHero />;
  if (!movie) {
    return (
      <div className="relative w-full h-[70vh] min-h-[450px] flex flex-col items-center justify-center text-center px-6 dark:bg-dark-bg bg-light-bg">
        <h1 className="font-display font-bold text-4xl md:text-6xl text-gradient-gold mb-4">ANTIGRAVITY</h1>
        <p className="dark:text-white/50 text-dark-bg/50 max-w-md">
          Beyond the Pull of Ordinary. Browse thousands of films and watch official trailers.
        </p>
        <Link to="/browse" className="btn-primary mt-8 px-8 py-3.5">
          <HiPlay className="w-5 h-5" /> Start Browsing
        </Link>
      </div>
    );
  }

  const year = movie.release_date?.split('-')[0] || '';
  const rating = movie.vote_average?.toFixed(1) || 'N/A';
  const genres = movie.genre_ids?.map((id) => GENRE_MAP[id]).filter(Boolean).slice(0, 3) || [];
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : '';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.3 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  return (
    <div className="relative w-full h-[85vh] min-h-[550px] max-h-[900px] overflow-hidden">
      {/* Background - Trailer or Image */}
      {showTrailer && trailerKey ? (
        <div className="absolute inset-0 z-0">
          <iframe
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&loop=1&playlist=${trailerKey}&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1`}
            className="absolute top-1/2 left-1/2 w-[180%] h-[180%] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            allow="autoplay; encrypted-media"
            allowFullScreen
            title="Background trailer"
            style={{ border: 0 }}
          />
        </div>
      ) : (
        <div className="absolute inset-0 z-0">
          <img
            src={getBackdropUrl(movie.backdrop_path) || FALLBACK_BACKDROP}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Gradient Overlays */}
      <div className="absolute inset-0 gradient-overlay-full z-[1]" />
      <div className="absolute inset-0 gradient-overlay-left z-[1]" />

      {/* Content */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 h-full flex flex-col justify-end pb-16 md:pb-24 px-6 md:px-16 max-w-4xl"
      >
        {/* Genre Tags */}
        <motion.div variants={itemVariants} className="flex flex-wrap gap-2 mb-4">
          {genres.map((genre) => (
            <span key={genre} className="badge-gold">{genre}</span>
          ))}
        </motion.div>

        {/* Title */}
        <motion.h1
          variants={itemVariants}
          className="font-display font-bold text-hero-sm md:text-hero text-white mb-4 leading-tight"
        >
          {movie.title}
        </motion.h1>

        {/* Metadata Row */}
        <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4 mb-4 text-sm text-white/70">
          <div className="flex items-center gap-1">
            <HiStar className="w-5 h-5 text-gravity-gold" />
            <span className="text-gravity-gold font-bold text-base">{rating}</span>
          </div>
          {year && <span className="font-medium">{year}</span>}
          {runtime && (
            <div className="flex items-center gap-1">
              <HiClock className="w-4 h-4" />
              <span>{runtime}</span>
            </div>
          )}
          <span className="px-2 py-0.5 rounded border border-white/20 text-xs font-medium">HD</span>
        </motion.div>

        {/* Overview */}
        <motion.p
          variants={itemVariants}
          className="text-white/70 text-sm md:text-base max-w-2xl line-clamp-3 mb-6 leading-relaxed"
        >
          {movie.overview}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div variants={itemVariants} className="flex flex-wrap gap-3">
          <Link to={`/player/${movie.id}`} className="btn-primary text-base px-8 py-3.5">
            <HiPlay className="w-5 h-5" />
            Watch Now
          </Link>
          <Link to={`/movie/${movie.id}`} className="btn-secondary text-base px-8 py-3.5">
            <HiInformationCircle className="w-5 h-5" />
            More Info
          </Link>
        </motion.div>
      </motion.div>

      {/* Bottom fade for seamless transition */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t dark:from-dark-bg from-light-bg to-transparent z-[2]" />
    </div>
  );
}
