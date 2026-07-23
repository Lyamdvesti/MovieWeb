import { useEffect } from 'react';

const DEFAULTS = {
  title: 'ANTIGRAVITY — Beyond the Pull of Ordinary',
  description:
    'ANTIGRAVITY — Beyond the Pull of Ordinary. Browse thousands of movies with ratings, cast, and official trailers. Movie data provided by TMDB.',
  image: '/favicon.svg',
};

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Sets document title and SEO/Open Graph meta tags for the current page.
 * Client-side (works for the browser tab and JS-rendering crawlers like
 * Googlebot). For social-scraper OG cards, see the SSR/prerender note in README.
 */
export default function useSeo({ title, description, image, type = 'website' } = {}) {
  useEffect(() => {
    const finalTitle = title ? `${title} — ANTIGRAVITY` : DEFAULTS.title;
    const finalDesc = description || DEFAULTS.description;
    const finalImage = image || DEFAULTS.image;
    const url = window.location.href;

    document.title = finalTitle;
    upsertMeta('name', 'description', finalDesc);

    upsertMeta('property', 'og:title', finalTitle);
    upsertMeta('property', 'og:description', finalDesc);
    upsertMeta('property', 'og:image', finalImage);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', url);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', finalTitle);
    upsertMeta('name', 'twitter:description', finalDesc);
    upsertMeta('name', 'twitter:image', finalImage);

    upsertCanonical(url);

    return () => {
      document.title = DEFAULTS.title;
    };
  }, [title, description, image, type]);
}
