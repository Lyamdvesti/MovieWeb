// Vercel Serverless Function — TMDB proxy.
//
// The browser calls `/api/tmdb/<tmdb-path>?<query>` and this function forwards
// it to the real TMDB API, injecting the secret API key server-side. The key
// (TMDB_API_KEY) is NEVER shipped to the client. Responses are cached at
// Vercel's edge so the same movie/search isn't refetched from TMDB repeatedly.

const TMDB_BASE = 'https://api.themoviedb.org/3';

export default async function handler(req, res) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'TMDB_API_KEY is not configured on the server.' });
  }

  // === HTTP-метод: GET — этот прокси-маршрут принимает ТОЛЬКО GET-запросы ===
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // The catch-all route gives us the path segments after /api/tmdb.
  const segments = req.query.path;
  const pathParts = Array.isArray(segments) ? segments : segments ? [segments] : [];

  // Only forward clean, relative path segments — never allow the caller to
  // change the target host or traverse out of the TMDB base (SSRF guard).
  const safePath = pathParts
    .filter((p) => p && p !== '..' && !p.includes('/') && !p.includes('\\'))
    .map((p) => encodeURIComponent(p))
    .join('/');

  const url = new URL(`${TMDB_BASE}/${safePath}`);

  // Copy through every query param except our internal `path`, then inject the key.
  for (const [key, value] of Object.entries(req.query)) {
    if (key === 'path') continue;
    url.searchParams.set(key, Array.isArray(value) ? value.join(',') : value);
  }
  url.searchParams.set('api_key', apiKey);
  if (!url.searchParams.has('language')) url.searchParams.set('language', 'en-US');

  try {
    // === HTTP-метод: GET — прокси делает GET-запрос к реальному TMDB API ===
    const tmdbRes = await fetch(url, {
      headers: { Accept: 'application/json' },
      // Abort slow upstream calls so we don't hang the function.
      signal: AbortSignal.timeout(10000),
    });

    const body = await tmdbRes.text();

    if (tmdbRes.ok) {
      // Cache successful responses at the edge: serve fresh for 1h, then
      // serve stale for up to a day while revalidating in the background.
      res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    } else {
      res.setHeader('Cache-Control', 'no-store');
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(tmdbRes.status).send(body);
  } catch (err) {
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    return res
      .status(isTimeout ? 504 : 502)
      .json({ error: isTimeout ? 'TMDB request timed out' : 'Failed to reach TMDB' });
  }
}
