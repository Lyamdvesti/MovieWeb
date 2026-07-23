import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { HiSearch, HiX, HiClock, HiTrendingUp, HiStar } from 'react-icons/hi';
import { getPosterUrl, FALLBACK_POSTER } from '../../config/tmdb';
import { useSearch, useTrending } from '../../hooks/useTMDB';
import useUIStore from '../../stores/uiStore';

export default function SearchModal() {
  const { isSearchOpen, closeSearch, searchHistory, addToSearchHistory, clearSearchHistory } = useUIStore();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const { data: searchResults, isLoading } = useSearch(debouncedQuery);
  const { data: trendingData } = useTrending('day');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  // CMD+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        useUIStore.getState().openSearch();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = 'hidden';
    } else {
      setQuery('');
      setDebouncedQuery('');
      document.body.style.overflow = '';
    }
  }, [isSearchOpen]);

  const handleSelect = useCallback((movie) => {
    addToSearchHistory(movie.title);
    closeSearch();
    navigate(`/movie/${movie.id}`);
  }, [addToSearchHistory, closeSearch, navigate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      addToSearchHistory(query.trim());
      closeSearch();
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleHistoryClick = (term) => {
    setQuery(term);
    setDebouncedQuery(term);
  };

  const movies = searchResults?.results?.filter((m) => m.poster_path) || [];
  const trendingMovies = trendingData?.results?.slice(0, 6) || [];

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-start justify-center pt-[10vh] px-4"
          onClick={closeSearch}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />

          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -20 }}
            transition={{ type: 'spring', damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl rounded-2xl dark:bg-dark-card bg-light-surface
              border dark:border-white/10 border-black/10 shadow-2xl overflow-hidden"
          >
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="flex items-center border-b dark:border-white/10 border-black/10">
              <HiSearch className="w-5 h-5 dark:text-white/40 text-dark-bg/40 ml-5" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies, shows, actors..."
                className="flex-1 px-4 py-4 bg-transparent dark:text-white text-dark-bg
                  placeholder:dark:text-white/30 placeholder:text-dark-bg/30
                  focus:outline-none text-base font-body"
              />
              <div className="flex items-center gap-2 pr-4">
                <kbd className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-xs
                  dark:bg-white/5 bg-black/5 dark:text-white/30 text-dark-bg/30
                  border dark:border-white/10 border-black/10 font-mono">
                  ESC
                </kbd>
                <button onClick={closeSearch} className="p-1 dark:text-white/40 text-dark-bg/40 hover:text-gravity-gold transition-colors">
                  <HiX className="w-5 h-5" />
                </button>
              </div>
            </form>

            {/* Results Area */}
            <div className="max-h-[60vh] overflow-y-auto scrollbar-thin">
              {/* Loading */}
              {isLoading && debouncedQuery && (
                <div className="p-8 text-center">
                  <div className="w-6 h-6 border-2 border-gravity-gold/30 border-t-gravity-gold rounded-full animate-spin mx-auto" />
                </div>
              )}

              {/* Search Results */}
              {!isLoading && movies.length > 0 && (
                <div className="p-3">
                  <p className="text-xs font-medium dark:text-white/40 text-dark-bg/40 px-3 mb-2 uppercase tracking-wider">
                    Results
                  </p>
                  {movies.slice(0, 8).map((movie) => (
                    <button
                      key={movie.id}
                      onClick={() => handleSelect(movie)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                        dark:hover:bg-white/5 hover:bg-black/5 transition-colors text-left"
                    >
                      <img
                        src={getPosterUrl(movie.poster_path, 'w200') || FALLBACK_POSTER}
                        alt={movie.title}
                        loading="lazy"
                        onError={(e) => { e.currentTarget.src = FALLBACK_POSTER; }}
                        className="w-10 h-14 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium dark:text-white text-dark-bg text-sm truncate">{movie.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs dark:text-white/40 text-dark-bg/40">
                            {movie.release_date?.split('-')[0]}
                          </span>
                          <div className="flex items-center gap-1">
                            <HiStar className="w-3 h-3 text-gravity-gold" />
                            <span className="text-xs text-gravity-gold">{movie.vote_average?.toFixed(1)}</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* No Results */}
              {!isLoading && debouncedQuery && movies.length === 0 && (
                <div className="p-8 text-center">
                  <p className="dark:text-white/50 text-dark-bg/50 text-sm">No results found for "{debouncedQuery}"</p>
                </div>
              )}

              {/* Empty State: History + Trending */}
              {!debouncedQuery && (
                <div className="p-3 space-y-4">
                  {/* Search History */}
                  {searchHistory.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between px-3 mb-2">
                        <p className="text-xs font-medium dark:text-white/40 text-dark-bg/40 uppercase tracking-wider flex items-center gap-1.5">
                          <HiClock className="w-3.5 h-3.5" /> Recent
                        </p>
                        <button onClick={clearSearchHistory} className="text-xs text-gravity-gold hover:text-gravity-gold-400 transition-colors">
                          Clear
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 px-3">
                        {searchHistory.map((term, i) => (
                          <button
                            key={i}
                            onClick={() => handleHistoryClick(term)}
                            className="tag-chip"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Trending */}
                  <div>
                    <p className="text-xs font-medium dark:text-white/40 text-dark-bg/40 px-3 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                      <HiTrendingUp className="w-3.5 h-3.5" /> Trending
                    </p>
                    {trendingMovies.map((movie) => (
                      <button
                        key={movie.id}
                        onClick={() => handleSelect(movie)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl
                          dark:hover:bg-white/5 hover:bg-black/5 transition-colors text-left"
                      >
                        <img
                          src={getPosterUrl(movie.poster_path, 'w200') || FALLBACK_POSTER}
                          alt={movie.title}
                          loading="lazy"
                          onError={(e) => { e.currentTarget.src = FALLBACK_POSTER; }}
                          className="w-8 h-12 rounded-lg object-cover flex-shrink-0"
                        />
                        <p className="font-medium dark:text-white text-dark-bg text-sm truncate">{movie.title}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
