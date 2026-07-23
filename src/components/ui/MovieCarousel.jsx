import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import MovieCard from './MovieCard';
import { SkeletonRow } from './Skeleton';

export default function MovieCarousel({ title, movies = [], isLoading, link, emoji }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  const scroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.75;
    el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
    setTimeout(checkScroll, 400);
  };

  if (isLoading) return <SkeletonRow />;
  if (!movies || movies.length === 0) return null;

  return (
    <div className="relative group">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <h2 className="text-xl md:text-2xl font-display font-bold dark:text-white text-dark-bg">
          {emoji && <span className="mr-2">{emoji}</span>}
          {title}
        </h2>
        {link && (
          <Link
            to={link}
            className="text-sm font-medium text-gravity-gold hover:text-gravity-gold-400 transition-colors flex items-center gap-1"
          >
            See All
            <HiChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Carousel Container */}
      <div className="relative">
        {/* Left Arrow */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="carousel-arrow left-0 -ml-2 md:left-0"
            aria-label="Scroll left"
          >
            <HiChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Scrollable Row */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-4 px-1"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {movies.map((movie, idx) => (
            <div key={movie.id} style={{ scrollSnapAlign: 'start' }}>
              <MovieCard movie={movie} index={idx} />
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="carousel-arrow right-0 -mr-2 md:right-0"
            aria-label="Scroll right"
          >
            <HiChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Fade edges */}
        <div className="absolute top-0 left-0 w-8 h-full bg-gradient-to-r dark:from-dark-bg from-light-bg to-transparent pointer-events-none z-[5] opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute top-0 right-0 w-8 h-full bg-gradient-to-l dark:from-dark-bg from-light-bg to-transparent pointer-events-none z-[5]" />
      </div>
    </div>
  );
}
