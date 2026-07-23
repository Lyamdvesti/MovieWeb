import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiFilter, HiX, HiChevronDown } from 'react-icons/hi';
import { BsGrid3X3GapFill, BsGrid1X2Fill } from 'react-icons/bs';
import MovieCard from '../components/ui/MovieCard';
import ErrorState from '../components/ui/ErrorState';
import useSeo from '../hooks/useSeo';
import { useInfiniteDiscover, useGenres } from '../hooks/useTMDB';

const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Most Popular' },
  { value: 'vote_average.desc', label: 'Highest Rated' },
  { value: 'release_date.desc', label: 'Newest First' },
  { value: 'revenue.desc', label: 'Highest Revenue' },
];

const YEAR_OPTIONS = ['2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015', '2010', '2005', '2000'];

const RATING_OPTIONS = [
  { value: '', label: 'Any' },
  { value: '7', label: '7+' },
  { value: '8', label: '8+' },
  { value: '9', label: '9+' },
];

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [gridSize, setGridSize] = useState('normal');
  const observerRef = useRef(null);

  useSeo({ title: 'Browse Movies', description: 'Discover and filter thousands of movies by genre, year, and rating on ANTIGRAVITY.' });

  // Filters from URL
  const selectedGenre = searchParams.get('genre') || '';
  const selectedSort = searchParams.get('sort') || 'popularity.desc';
  const selectedYear = searchParams.get('year') || '';
  const selectedRating = searchParams.get('rating') || '';

  const { data: genres } = useGenres();

  // Build discover params
  const discoverParams = {};
  if (selectedGenre) discoverParams.with_genres = selectedGenre;
  if (selectedSort) discoverParams.sort_by = selectedSort;
  if (selectedYear) {
    discoverParams['primary_release_date.gte'] = `${selectedYear}-01-01`;
    discoverParams['primary_release_date.lte'] = `${selectedYear}-12-31`;
  }
  if (selectedRating) {
    discoverParams['vote_average.gte'] = selectedRating;
    discoverParams['vote_count.gte'] = '100';
  }

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, refetch } = useInfiniteDiscover(discoverParams);

  // Infinite scroll observer
  const lastElementRef = useCallback((node) => {
    if (isFetchingNextPage) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasNextPage) {
        fetchNextPage();
      }
    });
    if (node) observerRef.current.observe(node);
  }, [isFetchingNextPage, hasNextPage, fetchNextPage]);

  const allMovies = data?.pages?.flatMap((page) => page.results) || [];
  const totalResults = data?.pages?.[0]?.total_results || 0;

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    setSearchParams(params);
  };

  const clearFilters = () => setSearchParams({});

  const hasActiveFilters = selectedGenre || selectedYear || selectedRating || selectedSort !== 'popularity.desc';

  return (
    <div className="pt-24 pb-16 px-4 md:px-8 lg:px-12 max-w-[1600px] mx-auto min-h-screen">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold dark:text-white text-dark-bg mb-2">
          Discover Movies
        </h1>
        <p className="dark:text-white/50 text-dark-bg/50 text-sm">
          {totalResults > 0 ? `${totalResults.toLocaleString()} movies found` : 'Explore our catalog'}
        </p>
      </motion.div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all
            ${filtersOpen
              ? 'border-gravity-gold/50 text-gravity-gold dark:bg-gravity-gold/10 bg-gravity-gold/10'
              : 'dark:border-white/10 border-black/10 dark:text-white/70 text-dark-bg/70 dark:hover:border-white/20 hover:border-black/20'
            }`}
        >
          <HiFilter className="w-4 h-4" /> Filters
          {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-gravity-gold" />}
        </button>

        {/* Sort Dropdown */}
        <div className="relative">
          <select
            value={selectedSort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="appearance-none px-4 py-2.5 pr-10 rounded-xl border dark:border-white/10 border-black/10
              dark:bg-dark-card bg-light-card text-sm font-medium dark:text-white/70 text-dark-bg/70
              focus:outline-none focus:border-gravity-gold/50 cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <HiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 dark:text-white/40 text-dark-bg/40 pointer-events-none" />
        </div>

        {/* Grid Toggle */}
        <div className="ml-auto flex items-center gap-1 dark:bg-white/5 bg-black/5 rounded-xl p-1">
          <button
            onClick={() => setGridSize('normal')}
            className={`p-2 rounded-lg transition-colors ${gridSize === 'normal' ? 'dark:bg-white/10 bg-black/10 text-gravity-gold' : 'dark:text-white/40 text-dark-bg/40'}`}
          >
            <BsGrid3X3GapFill className="w-4 h-4" />
          </button>
          <button
            onClick={() => setGridSize('large')}
            className={`p-2 rounded-lg transition-colors ${gridSize === 'large' ? 'dark:bg-white/10 bg-black/10 text-gravity-gold' : 'dark:text-white/40 text-dark-bg/40'}`}
          >
            <BsGrid1X2Fill className="w-4 h-4" />
          </button>
        </div>

        {hasActiveFilters && (
          <button onClick={clearFilters} className="flex items-center gap-1 text-sm text-gravity-gold hover:text-gravity-gold-400 transition-colors">
            <HiX className="w-4 h-4" /> Clear all
          </button>
        )}
      </div>

      {/* Filter Panel */}
      {filtersOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="mb-8 p-6 rounded-2xl dark:bg-dark-card bg-light-card border dark:border-white/10 border-black/10 space-y-6"
        >
          {/* Genre Chips */}
          <div>
            <p className="text-sm font-medium dark:text-white/60 text-dark-bg/60 mb-3">Genre</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => updateFilter('genre', '')}
                className={`tag-chip ${!selectedGenre ? 'tag-chip-active' : ''}`}
              >
                All
              </button>
              {genres?.map((g) => (
                <button
                  key={g.id}
                  onClick={() => updateFilter('genre', g.id.toString())}
                  className={`tag-chip ${selectedGenre === g.id.toString() ? 'tag-chip-active' : ''}`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>

          {/* Year */}
          <div>
            <p className="text-sm font-medium dark:text-white/60 text-dark-bg/60 mb-3">Year</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => updateFilter('year', '')} className={`tag-chip ${!selectedYear ? 'tag-chip-active' : ''}`}>
                All
              </button>
              {YEAR_OPTIONS.map((y) => (
                <button key={y} onClick={() => updateFilter('year', y)} className={`tag-chip ${selectedYear === y ? 'tag-chip-active' : ''}`}>
                  {y}
                </button>
              ))}
            </div>
          </div>

          {/* Rating */}
          <div>
            <p className="text-sm font-medium dark:text-white/60 text-dark-bg/60 mb-3">Rating</p>
            <div className="flex flex-wrap gap-2">
              {RATING_OPTIONS.map((r) => (
                <button key={r.value} onClick={() => updateFilter('rating', r.value)} className={`tag-chip ${selectedRating === r.value ? 'tag-chip-active' : ''}`}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Error State */}
      {isError && !isLoading && (
        <ErrorState
          title="Couldn’t load movies"
          message="The movie service is temporarily unreachable. Please try again."
          onRetry={refetch}
        />
      )}

      {/* Movie Grid */}
      {!isError && (
      <div className={`grid gap-4 md:gap-6 ${
        gridSize === 'large'
          ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
          : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'
      }`}>
        {isLoading
          ? Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="w-full">
                <div className="skeleton w-full aspect-[2/3] rounded-xl mb-3" />
                <div className="skeleton h-4 w-3/4 rounded mb-2" />
                <div className="skeleton h-3 w-1/2 rounded" />
              </div>
            ))
          : allMovies.map((movie, idx) => (
              <div key={`${movie.id}-${idx}`} ref={idx === allMovies.length - 1 ? lastElementRef : null}>
                <MovieCard movie={movie} index={idx} size={gridSize === 'large' ? 'lg' : 'md'} />
              </div>
            ))
        }
      </div>
      )}

      {/* Loading More */}
      {isFetchingNextPage && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-2 border-gravity-gold/30 border-t-gravity-gold rounded-full animate-spin" />
        </div>
      )}

      {/* No Results */}
      {!isLoading && !isError && allMovies.length === 0 && (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">🎬</p>
          <p className="text-xl font-display font-bold dark:text-white text-dark-bg mb-2">No movies found</p>
          <p className="dark:text-white/50 text-dark-bg/50 text-sm">Try adjusting your filters</p>
          <button onClick={clearFilters} className="btn-primary mt-6 mx-auto">Clear Filters</button>
        </div>
      )}
    </div>
  );
}
