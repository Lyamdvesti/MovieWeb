// All TMDB API calls go through our own server-side proxy (see /api/tmdb),
// which injects the secret key. The key is never exposed to the browser.
// Override the proxy path with VITE_TMDB_PROXY if needed.
const TMDB_PROXY_URL = import.meta.env.VITE_TMDB_PROXY || '/api/tmdb';

// Images are served straight from TMDB's public image CDN (no key required).
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const tmdbConfig = {
  baseUrl: TMDB_PROXY_URL,
  imageBase: TMDB_IMAGE_BASE,
};

// Image URL helpers
export const getImageUrl = (path, size = 'w500') => {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

export const getPosterUrl = (path, size = 'w500') => getImageUrl(path, size);
export const getBackdropUrl = (path, size = 'original') => getImageUrl(path, size);
export const getProfileUrl = (path, size = 'w185') => getImageUrl(path, size);

// Fallback images
export const FALLBACK_POSTER = 'data:image/svg+xml,' + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="500" height="750" viewBox="0 0 500 750">
    <rect width="500" height="750" fill="#1A1A2E"/>
    <text x="250" y="375" font-family="sans-serif" font-size="24" fill="#555" text-anchor="middle" dominant-baseline="middle">No Image</text>
  </svg>
`);

export const FALLBACK_BACKDROP = 'data:image/svg+xml,' + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
    <rect width="1280" height="720" fill="#0A0A0F"/>
    <text x="640" y="360" font-family="sans-serif" font-size="32" fill="#333" text-anchor="middle" dominant-baseline="middle">No Backdrop</text>
  </svg>
`);

// Genre ID to name mapping
export const GENRE_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

// Featured genre IDs for carousels
export const FEATURED_GENRES = [
  { id: 28, name: 'Action', emoji: '💥' },
  { id: 18, name: 'Drama', emoji: '🎭' },
  { id: 878, name: 'Sci-Fi', emoji: '🚀' },
  { id: 27, name: 'Horror', emoji: '👻' },
  { id: 35, name: 'Comedy', emoji: '😂' },
  { id: 99, name: 'Documentaries', emoji: '📹' },
  { id: 53, name: 'Thriller', emoji: '🔪' },
  { id: 10749, name: 'Romance', emoji: '💕' },
  { id: 16, name: 'Animation', emoji: '🎨' },
  { id: 14, name: 'Fantasy', emoji: '🧙' },
];

// Language codes
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'hi', name: 'Hindi' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
];

export default tmdbConfig;
