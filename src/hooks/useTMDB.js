import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import {
  getTrending,
  getPopular,
  getTopRated,
  getNowPlaying,
  getUpcoming,
  getMovieDetails,
  getByGenre,
  searchMovies,
  discoverMovies,
  getGenres,
} from '../services/tmdbApi';

// ============ TRENDING ============
export const useTrending = (timeWindow = 'week') => {
  return useQuery({
    queryKey: ['trending', timeWindow],
    queryFn: () => getTrending(timeWindow),
    staleTime: 1000 * 60 * 10, // 10 min
  });
};

// ============ POPULAR ============
export const usePopular = (page = 1) => {
  return useQuery({
    queryKey: ['popular', page],
    queryFn: () => getPopular(page),
    staleTime: 1000 * 60 * 10,
  });
};

// ============ TOP RATED ============
export const useTopRated = (page = 1) => {
  return useQuery({
    queryKey: ['topRated', page],
    queryFn: () => getTopRated(page),
    staleTime: 1000 * 60 * 10,
  });
};

// ============ NOW PLAYING ============
export const useNowPlaying = () => {
  return useQuery({
    queryKey: ['nowPlaying'],
    queryFn: () => getNowPlaying(),
    staleTime: 1000 * 60 * 10,
  });
};

// ============ UPCOMING ============
export const useUpcoming = () => {
  return useQuery({
    queryKey: ['upcoming'],
    queryFn: () => getUpcoming(),
    staleTime: 1000 * 60 * 10,
  });
};

// ============ MOVIE DETAILS ============
export const useMovieDetails = (movieId) => {
  return useQuery({
    queryKey: ['movie', movieId],
    queryFn: () => getMovieDetails(movieId),
    enabled: !!movieId,
    staleTime: 1000 * 60 * 30, // 30 min
  });
};

// ============ BY GENRE ============
export const useByGenre = (genreId, page = 1) => {
  return useQuery({
    queryKey: ['genre', genreId, page],
    queryFn: () => getByGenre(genreId, page),
    enabled: !!genreId,
    staleTime: 1000 * 60 * 10,
  });
};

// ============ SEARCH ============
export const useSearch = (query, page = 1) => {
  return useQuery({
    queryKey: ['search', query, page],
    queryFn: () => searchMovies(query, page),
    enabled: query?.length >= 2,
    staleTime: 1000 * 60 * 5,
  });
};

// ============ DISCOVER (Infinite) ============
export const useInfiniteDiscover = (filters = {}) => {
  return useInfiniteQuery({
    queryKey: ['discover', filters],
    queryFn: ({ pageParam = 1 }) => discoverMovies({ ...filters, page: pageParam }),
    getNextPageParam: (lastPage) => {
      if (lastPage.page < lastPage.total_pages && lastPage.page < 20) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    staleTime: 1000 * 60 * 10,
  });
};

// ============ GENRES LIST ============
export const useGenres = () => {
  return useQuery({
    queryKey: ['genres'],
    queryFn: getGenres,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};
