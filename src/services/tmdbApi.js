import axios from 'axios';
import { tmdbConfig } from '../config/tmdb';

// baseURL points at our own proxy (/api/tmdb). The API key is added
// server-side by the proxy, so it is intentionally absent here.
//
// ВНИМАНИЕ: все функции ниже читают данные, поэтому каждая использует
// tmdbApi.get(...) — это HTTP-метод GET.
const tmdbApi = axios.create({
  baseURL: tmdbConfig.baseUrl,
  params: {
    language: 'en-US',
  },
});

// ============ TRENDING ============
// === HTTP-метод: GET — получить трендовые фильмы ===
export const getTrending = async (timeWindow = 'week', page = 1) => {
  const { data } = await tmdbApi.get(`/trending/movie/${timeWindow}`, {
    params: { page },
  });
  return data;
};

// ============ MOVIES ============
// === HTTP-метод: GET — получить популярные фильмы ===
export const getPopular = async (page = 1) => {
  const { data } = await tmdbApi.get('/movie/popular', { params: { page } });
  return data;
};

// === HTTP-метод: GET — получить фильмы с высшим рейтингом ===
export const getTopRated = async (page = 1) => {
  const { data } = await tmdbApi.get('/movie/top_rated', { params: { page } });
  return data;
};

// === HTTP-метод: GET — получить фильмы, идущие сейчас в прокате ===
export const getNowPlaying = async (page = 1) => {
  const { data } = await tmdbApi.get('/movie/now_playing', { params: { page } });
  return data;
};

// === HTTP-метод: GET — получить ближайшие премьеры ===
export const getUpcoming = async (page = 1) => {
  const { data } = await tmdbApi.get('/movie/upcoming', { params: { page } });
  return data;
};

// ============ MOVIE DETAILS ============
// === HTTP-метод: GET — получить детали одного фильма ===
export const getMovieDetails = async (movieId) => {
  const { data } = await tmdbApi.get(`/movie/${movieId}`, {
    params: { append_to_response: 'credits,videos,similar,reviews,recommendations,watch/providers' },
  });
  return data;
};

// === HTTP-метод: GET — получить актёрский состав фильма ===
export const getMovieCredits = async (movieId) => {
  const { data } = await tmdbApi.get(`/movie/${movieId}/credits`);
  return data;
};

// === HTTP-метод: GET — получить видео (трейлеры) фильма ===
export const getMovieVideos = async (movieId) => {
  const { data } = await tmdbApi.get(`/movie/${movieId}/videos`);
  return data;
};

// === HTTP-метод: GET — получить похожие фильмы ===
export const getSimilarMovies = async (movieId, page = 1) => {
  const { data } = await tmdbApi.get(`/movie/${movieId}/similar`, {
    params: { page },
  });
  return data;
};

// === HTTP-метод: GET — получить рецензии на фильм ===
export const getMovieReviews = async (movieId, page = 1) => {
  const { data } = await tmdbApi.get(`/movie/${movieId}/reviews`, {
    params: { page },
  });
  return data;
};

// ============ DISCOVER ============
// === HTTP-метод: GET — подобрать фильмы по фильтрам ===
export const discoverMovies = async (params = {}) => {
  const { data } = await tmdbApi.get('/discover/movie', {
    params: {
      sort_by: 'popularity.desc',
      include_adult: false,
      ...params,
    },
  });
  return data;
};

export const getByGenre = async (genreId, page = 1) => {
  return discoverMovies({
    with_genres: genreId,
    page,
  });
};

// ============ SEARCH ============
// === HTTP-метод: GET — поиск фильмов по названию ===
export const searchMovies = async (query, page = 1) => {
  const { data } = await tmdbApi.get('/search/movie', {
    params: { query, page, include_adult: false },
  });
  return data;
};

// === HTTP-метод: GET — мульти-поиск (фильмы, персоны и т.д.) ===
export const searchMulti = async (query, page = 1) => {
  const { data } = await tmdbApi.get('/search/multi', {
    params: { query, page, include_adult: false },
  });
  return data;
};

// ============ GENRES ============
// === HTTP-метод: GET — получить список жанров ===
export const getGenres = async () => {
  const { data } = await tmdbApi.get('/genre/movie/list');
  return data.genres;
};

// ============ PERSON ============
// === HTTP-метод: GET — получить данные о персоне (актёре/режиссёре) ===
export const getPersonDetails = async (personId) => {
  const { data } = await tmdbApi.get(`/person/${personId}`, {
    params: { append_to_response: 'movie_credits' },
  });
  return data;
};

// ============ HELPERS ============
export const getTrailerKey = (videos) => {
  if (!videos || !videos.results) return null;
  const trailer = videos.results.find(
    (v) => v.type === 'Trailer' && v.site === 'YouTube'
  );
  const teaser = videos.results.find(
    (v) => v.type === 'Teaser' && v.site === 'YouTube'
  );
  return trailer?.key || teaser?.key || videos.results[0]?.key || null;
};

export default tmdbApi;
