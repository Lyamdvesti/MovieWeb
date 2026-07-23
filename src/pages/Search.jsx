import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiSearch, HiMicrophone, HiClock, HiTrendingUp, HiX } from 'react-icons/hi';
import MovieCard from '../components/ui/MovieCard';
import ErrorState from '../components/ui/ErrorState';
import useSeo from '../hooks/useSeo';
import { useSearch, useTrending } from '../hooks/useTMDB';
import useUIStore from '../stores/uiStore';

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef(null);

  const { searchHistory, addToSearchHistory, clearSearchHistory } = useUIStore();
  const { data: searchResults, isLoading, isError, refetch } = useSearch(debouncedQuery);
  const { data: trendingData } = useTrending('day');

  useSeo({
    title: debouncedQuery.trim() ? `Search: ${debouncedQuery.trim()}` : 'Search',
    description: 'Search thousands of movies, actors, and directors on ANTIGRAVITY.',
  });

  // The search query only fires at >= 2 characters (see useSearch), so treat a
  // 1-character query as "not yet searching" to avoid a flash of "no results".
  const isSearching = debouncedQuery.trim().length >= 2;

  // Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      if (query) setSearchParams({ q: query });
      else setSearchParams({});
    }, 300);
    return () => clearTimeout(timer);
  }, [query, setSearchParams]);

  // Auto-focus
  useEffect(() => { inputRef.current?.focus(); }, []);

  // Voice search
  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setQuery(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const movies = searchResults?.results?.filter((m) => m.poster_path) || [];
  const trendingMovies = trendingData?.results?.slice(0, 10) || [];

  return (
    <div className="pt-24 pb-16 px-4 md:px-8 lg:px-12 max-w-[1400px] mx-auto min-h-screen">
      {/* Search Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-3xl md:text-4xl font-display font-bold dark:text-white text-dark-bg mb-6">Search</h1>

        {/* Search Input */}
        <div className="relative max-w-2xl">
          <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 dark:text-white/30 text-dark-bg/30" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, actors, directors..."
            className="w-full pl-12 pr-24 py-4 rounded-2xl text-base
              dark:bg-dark-card bg-light-card border dark:border-white/10 border-black/10
              dark:text-white text-dark-bg placeholder:dark:text-white/30 placeholder:text-dark-bg/30
              focus:outline-none focus:border-gravity-gold/50 focus:ring-1 focus:ring-gravity-gold/20
              transition-all font-body"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {query && (
              <button onClick={() => setQuery('')} className="p-1.5 dark:text-white/40 text-dark-bg/40 hover:text-gravity-gold transition-colors">
                <HiX className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={startVoiceSearch}
              className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'dark:text-white/40 text-dark-bg/40 hover:text-gravity-gold dark:hover:bg-white/5 hover:bg-black/5'}`}
              aria-label="Voice search"
            >
              <HiMicrophone className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Results */}
      {isSearching ? (
        <div>
          {isError ? (
            <ErrorState
              title="Search is unavailable"
              message="We couldn’t reach the search service. Please try again in a moment."
              onRetry={refetch}
            />
          ) : isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i}>
                  <div className="skeleton w-full aspect-[2/3] rounded-xl mb-3" />
                  <div className="skeleton h-4 w-3/4 rounded mb-2" />
                  <div className="skeleton h-3 w-1/2 rounded" />
                </div>
              ))}
            </div>
          ) : movies.length > 0 ? (
            <>
              <p className="dark:text-white/50 text-dark-bg/50 text-sm mb-6">
                Found {searchResults.total_results} results for "{debouncedQuery}"
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                {movies.map((movie, idx) => (
                  <div key={movie.id} onClick={() => addToSearchHistory(debouncedQuery)}>
                    <MovieCard movie={movie} index={idx} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-6xl mb-4">🔍</p>
              <p className="text-xl font-display font-bold dark:text-white text-dark-bg mb-2">No results found</p>
              <p className="dark:text-white/50 text-dark-bg/50 text-sm">Try different keywords or check your spelling</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          {/* Search History */}
          {searchHistory.length > 0 && (
            <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg flex items-center gap-2">
                  <HiClock className="w-5 h-5 dark:text-white/40 text-dark-bg/40" /> Recent Searches
                </h2>
                <button onClick={clearSearchHistory} className="text-sm text-gravity-gold hover:text-gravity-gold-400 transition-colors">Clear all</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {searchHistory.map((term, i) => (
                  <button key={i} onClick={() => setQuery(term)} className="tag-chip">{term}</button>
                ))}
              </div>
            </motion.section>
          )}

          {/* Trending */}
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg flex items-center gap-2 mb-6">
              <HiTrendingUp className="w-5 h-5 text-gravity-gold" /> Trending Now
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {trendingMovies.map((movie, idx) => (
                <MovieCard key={movie.id} movie={movie} index={idx} />
              ))}
            </div>
          </motion.section>
        </div>
      )}
    </div>
  );
}
