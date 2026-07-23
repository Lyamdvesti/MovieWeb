import React, { useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiPlay, HiPlus, HiCheck, HiStar, HiClock, HiGlobeAlt, HiShare, HiCalendar } from 'react-icons/hi';
import { useMovieDetails } from '../hooks/useTMDB';
import { getBackdropUrl, getPosterUrl, getProfileUrl, FALLBACK_POSTER, FALLBACK_BACKDROP, GENRE_MAP } from '../config/tmdb';
import { getTrailerKey } from '../services/tmdbApi';
import useSeo from '../hooks/useSeo';
import MovieCarousel from '../components/ui/MovieCarousel';
import { SkeletonHero, SkeletonText } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import useWatchlistStore from '../stores/watchlistStore';
import useUIStore from '../stores/uiStore';
import useAuthStore from '../stores/authStore';

export default function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: movie, isLoading, isError, refetch } = useMovieDetails(id);
  const addToWatchlist = useWatchlistStore((s) => s.addToWatchlist);
  const removeFromWatchlist = useWatchlistStore((s) => s.removeFromWatchlist);
  const isInWatchlist = useWatchlistStore((s) => s.isInWatchlist);
  const addToast = useUIStore((s) => s.addToast);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  useSeo({
    title: movie?.title,
    description: movie?.overview
      ? movie.overview.slice(0, 160)
      : undefined,
    image: movie?.backdrop_path ? getBackdropUrl(movie.backdrop_path, 'w780') : undefined,
    type: 'video.movie',
  });

  if (isError) {
    return (
      <div className="dark:bg-dark-bg bg-light-bg">
        <ErrorState
          fullScreen
          title="Couldn’t load this movie"
          message="The title may be unavailable or the movie service is temporarily unreachable."
          onRetry={refetch}
        />
      </div>
    );
  }

  if (isLoading || !movie) {
    return (
      <div className="dark:bg-dark-bg bg-light-bg min-h-screen">
        <SkeletonHero />
        <div className="px-4 md:px-16 py-8 space-y-6 max-w-[1400px] mx-auto">
          <SkeletonText lines={4} />
        </div>
      </div>
    );
  }

  const inWatchlist = isInWatchlist(movie.id);
  const trailerKey = getTrailerKey(movie.videos);
  const director = movie.credits?.crew?.find((c) => c.job === 'Director');
  const cast = movie.credits?.cast?.slice(0, 12) || [];
  const rating = movie.vote_average?.toFixed(1);
  const year = movie.release_date?.split('-')[0];
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : '';
  const reviews = movie.reviews?.results?.slice(0, 5) || [];
  const similar = movie.similar?.results || [];
  const watchProviders = movie['watch/providers']?.results?.US;
  const streamProviders = watchProviders?.flatrate || [];
  const rentProviders = watchProviders?.rent || [];
  const buyProviders = watchProviders?.buy || [];
  const watchLink = watchProviders?.link;

  const handleWatchlist = () => {
    if (!isAuthenticated) {
      addToast({ type: 'info', message: 'Sign in to save titles to your watchlist', title: 'Sign in required' });
      navigate(`/signin?next=${encodeURIComponent(location.pathname)}`);
      return;
    }
    if (inWatchlist) {
      removeFromWatchlist(movie.id);
      addToast({ type: 'info', message: 'Removed from watchlist' });
    } else {
      addToWatchlist(movie);
      addToast({ type: 'success', message: 'Added to watchlist', title: movie.title });
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: movie.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      addToast({ type: 'success', message: 'Link copied to clipboard!' });
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="dark:bg-dark-bg bg-light-bg min-h-screen">
      {/* Hero Backdrop */}
      <div className="relative w-full h-[70vh] min-h-[450px] max-h-[750px]">
        <img
          src={getBackdropUrl(movie.backdrop_path) || FALLBACK_BACKDROP}
          alt={movie.title}
          onError={(e) => { e.currentTarget.src = FALLBACK_BACKDROP; }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 gradient-overlay-full" />
        <div className="absolute inset-0 gradient-overlay-left" />
      </div>

      {/* Content */}
      <div className="relative z-10 -mt-64 md:-mt-80 px-4 md:px-16 max-w-[1400px] mx-auto">
        <motion.div
          initial="hidden" animate="visible"
          transition={{ staggerChildren: 0.1 }}
          className="flex flex-col md:flex-row gap-8"
        >
          {/* Poster */}
          <motion.div variants={itemVariants} className="hidden md:block flex-shrink-0">
            <img
              src={getPosterUrl(movie.poster_path) || FALLBACK_POSTER}
              alt={movie.title}
              onError={(e) => { e.currentTarget.src = FALLBACK_POSTER; }}
              className="w-[260px] rounded-2xl shadow-2xl border border-white/10"
            />
          </motion.div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            {/* Genres */}
            <motion.div variants={itemVariants} className="flex flex-wrap gap-2 mb-3">
              {movie.genres?.map((g) => (
                <span key={g.id} className="badge-gold">{g.name}</span>
              ))}
            </motion.div>

            {/* Title */}
            <motion.h1 variants={itemVariants} className="text-3xl md:text-5xl font-display font-bold dark:text-white text-dark-bg mb-2 leading-tight">
              {movie.title}
            </motion.h1>

            {movie.tagline && (
              <motion.p variants={itemVariants} className="italic dark:text-white/40 text-dark-bg/40 mb-4 text-sm">
                "{movie.tagline}"
              </motion.p>
            )}

            {/* Meta Row */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4 mb-6 text-sm dark:text-white/60 text-dark-bg/60">
              <div className="flex items-center gap-1">
                <HiStar className="w-5 h-5 text-gravity-gold" />
                <span className="text-gravity-gold font-bold text-lg">{rating}</span>
                <span className="dark:text-white/40 text-dark-bg/40">/ 10</span>
              </div>
              {year && <div className="flex items-center gap-1"><HiCalendar className="w-4 h-4" />{year}</div>}
              {runtime && <div className="flex items-center gap-1"><HiClock className="w-4 h-4" />{runtime}</div>}
              {movie.original_language && <div className="flex items-center gap-1"><HiGlobeAlt className="w-4 h-4" />{movie.original_language.toUpperCase()}</div>}
              {movie.adult ? <span className="badge bg-red-500/20 text-red-400 border border-red-500/30">18+</span> : <span className="badge dark:bg-white/5 bg-black/5 dark:text-white/40 text-dark-bg/40">PG-13</span>}
            </motion.div>

            {/* Action Buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap gap-3 mb-8">
              <Link to={`/player/${movie.id}`} className="btn-primary px-8 py-3.5 text-base">
                <HiPlay className="w-5 h-5" /> Watch Now
              </Link>
              <button onClick={handleWatchlist} className="btn-secondary px-6 py-3.5">
                {inWatchlist ? <><HiCheck className="w-5 h-5 text-gravity-gold" /> In Watchlist</> : <><HiPlus className="w-5 h-5" /> Watchlist</>}
              </button>
              <button onClick={handleShare} className="btn-ghost px-4 py-3.5">
                <HiShare className="w-5 h-5" />
              </button>
            </motion.div>

            {/* Where to Watch */}
            {(streamProviders.length > 0 || rentProviders.length > 0 || buyProviders.length > 0) && (
              <motion.div variants={itemVariants} className="mb-8">
                <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-3">Where to Watch</h2>
                {[
                  { label: 'Stream', list: streamProviders },
                  { label: 'Rent', list: rentProviders },
                  { label: 'Buy', list: buyProviders },
                ].filter((g) => g.list.length > 0).map((g) => (
                  <div key={g.label} className="flex items-center gap-3 mb-2">
                    <span className="dark:text-white/40 text-dark-bg/40 text-xs w-14 flex-shrink-0">{g.label}</span>
                    <div className="flex gap-2">
                      {g.list.map((p) => (
                        <a
                          key={p.provider_id}
                          href={watchLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={p.provider_name}
                          className="w-9 h-9 rounded-lg overflow-hidden border dark:border-white/10 border-black/10 hover:scale-110 transition-transform"
                        >
                          <img src={getPosterUrl(p.logo_path, 'w92')} alt={p.provider_name} className="w-full h-full object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
                {watchLink && (
                  <a href={watchLink} target="_blank" rel="noopener noreferrer" className="text-xs dark:text-white/30 text-dark-bg/30 hover:underline">
                    Streaming data provided by JustWatch
                  </a>
                )}
              </motion.div>
            )}

            {/* Synopsis */}
            <motion.div variants={itemVariants} className="mb-8">
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-3">Synopsis</h2>
              <p className="dark:text-white/60 text-dark-bg/60 leading-relaxed text-sm md:text-base">{movie.overview}</p>
            </motion.div>

            {/* Director */}
            {director && (
              <motion.div variants={itemVariants} className="mb-4">
                <span className="dark:text-white/40 text-dark-bg/40 text-sm">Director: </span>
                <span className="dark:text-white text-dark-bg text-sm font-medium">{director.name}</span>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Trailer */}
        {trailerKey && (
          <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-12 mb-12">
            <h2 className="text-xl font-display font-bold dark:text-white text-dark-bg mb-6">Trailer</h2>
            <div className="relative aspect-video max-w-4xl rounded-2xl overflow-hidden border dark:border-white/10 border-black/10 shadow-2xl">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${trailerKey}?rel=0&modestbranding=1`}
                className="w-full h-full"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={`${movie.title} Trailer`}
              />
            </div>
          </motion.section>
        )}

        {/* Cast */}
        {cast.length > 0 && (
          <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12">
            <h2 className="text-xl font-display font-bold dark:text-white text-dark-bg mb-6">Top Cast</h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-4">
              {cast.map((person) => (
                <div key={person.id} className="flex-shrink-0 w-28 text-center group">
                  <div className="w-24 h-24 mx-auto rounded-full overflow-hidden mb-2 border-2 border-transparent group-hover:border-gravity-gold/50 transition-colors">
                    {person.profile_path ? (
                      <img src={getProfileUrl(person.profile_path)} alt={person.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full dark:bg-dark-card bg-light-card flex items-center justify-center dark:text-white/20 text-dark-bg/20 text-2xl font-display">{person.name[0]}</div>
                    )}
                  </div>
                  <p className="text-xs font-medium dark:text-white text-dark-bg line-clamp-1">{person.name}</p>
                  <p className="text-xs dark:text-white/40 text-dark-bg/40 line-clamp-1">{person.character}</p>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Similar Movies */}
        {similar.length > 0 && (
          <section className="mb-12">
            <MovieCarousel title="Similar Movies" movies={similar} />
          </section>
        )}

        {/* Reviews */}
        {reviews.length > 0 && (
          <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12">
            <h2 className="text-xl font-display font-bold dark:text-white text-dark-bg mb-6">Reviews</h2>
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="p-5 rounded-2xl dark:bg-dark-card bg-light-card border dark:border-white/5 border-black/5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full dark:bg-nebula-purple/20 bg-nebula-purple/10 flex items-center justify-center text-nebula-purple font-bold text-sm">
                      {review.author?.[0]?.toUpperCase() || 'A'}
                    </div>
                    <div>
                      <p className="font-medium text-sm dark:text-white text-dark-bg">{review.author}</p>
                      {review.author_details?.rating && (
                        <div className="flex items-center gap-1">
                          <HiStar className="w-3 h-3 text-gravity-gold" />
                          <span className="text-xs text-gravity-gold">{review.author_details.rating}/10</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="dark:text-white/60 text-dark-bg/60 text-sm leading-relaxed line-clamp-4">{review.content}</p>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
