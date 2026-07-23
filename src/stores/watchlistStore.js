import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useWatchlistStore = create(
  persist(
    (set, get) => ({
      watchlist: [],
      watchHistory: [],
      continueWatching: [],
      ratings: {},

      // Watchlist
      addToWatchlist: (movie) => {
        const current = get().watchlist;
        if (!current.find((m) => m.id === movie.id)) {
          set({ watchlist: [{ ...movie, addedAt: Date.now() }, ...current] });
          return true;
        }
        return false;
      },

      removeFromWatchlist: (movieId) => {
        set({ watchlist: get().watchlist.filter((m) => m.id !== movieId) });
      },

      isInWatchlist: (movieId) => {
        return get().watchlist.some((m) => m.id === movieId);
      },

      // Watch History
      addToHistory: (movie) => {
        const current = get().watchHistory;
        const filtered = current.filter((m) => m.id !== movie.id);
        set({
          watchHistory: [
            { ...movie, watchedAt: Date.now() },
            ...filtered,
          ].slice(0, 100), // Keep last 100
        });
      },

      clearHistory: () => set({ watchHistory: [] }),

      // Continue Watching (with progress)
      updateProgress: (movie, progress, duration) => {
        const current = get().continueWatching;
        const filtered = current.filter((m) => m.id !== movie.id);
        
        if (progress >= 0.95) {
          // Movie finished, remove from continue watching
          set({ continueWatching: filtered });
          get().addToHistory(movie);
          return;
        }

        set({
          continueWatching: [
            {
              ...movie,
              progress,
              duration,
              updatedAt: Date.now(),
            },
            ...filtered,
          ].slice(0, 20),
        });
      },

      removeFromContinueWatching: (movieId) => {
        set({
          continueWatching: get().continueWatching.filter((m) => m.id !== movieId),
        });
      },

      // Ratings
      rateMovie: (movieId, rating) => {
        set({
          ratings: { ...get().ratings, [movieId]: { rating, ratedAt: Date.now() } },
        });
      },

      getMovieRating: (movieId) => {
        return get().ratings[movieId]?.rating || null;
      },

      // Stats
      getStats: () => {
        const { watchHistory, ratings, watchlist } = get();
        const totalWatched = watchHistory.length;
        const totalRated = Object.keys(ratings).length;
        const totalWatchlist = watchlist.length;
        
        // Estimated hours (average 2h per movie)
        const hoursWatched = totalWatched * 2;
        
        // Genre frequency from history
        const genreCounts = {};
        watchHistory.forEach((movie) => {
          if (movie.genre_ids) {
            movie.genre_ids.forEach((gid) => {
              genreCounts[gid] = (genreCounts[gid] || 0) + 1;
            });
          }
        });

        return {
          totalWatched,
          totalRated,
          totalWatchlist,
          hoursWatched,
          genreCounts,
        };
      },
    }),
    {
      name: 'antigravity-watchlist',
    }
  )
);

export default useWatchlistStore;
