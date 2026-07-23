import React from 'react';
import { motion } from 'framer-motion';
import HeroSection from '../components/ui/HeroSection';
import MovieCarousel from '../components/ui/MovieCarousel';
import { useTrending, useTopRated, useNowPlaying, useUpcoming, useByGenre } from '../hooks/useTMDB';
import useWatchlistStore from '../stores/watchlistStore';

export default function Home() {
  const { data: trending, isLoading: trendingLoading } = useTrending();
  const { data: topRated, isLoading: topRatedLoading } = useTopRated();
  const { data: nowPlaying, isLoading: nowPlayingLoading } = useNowPlaying();
  const { data: upcoming, isLoading: upcomingLoading } = useUpcoming();
  const { data: action, isLoading: actionLoading } = useByGenre(28);
  const { data: drama, isLoading: dramaLoading } = useByGenre(18);
  const { data: sciFi, isLoading: sciFiLoading } = useByGenre(878);
  const { data: horror, isLoading: horrorLoading } = useByGenre(27);
  const { data: comedy, isLoading: comedyLoading } = useByGenre(35);
  const { data: docs, isLoading: docsLoading } = useByGenre(99);

  const continueWatching = useWatchlistStore((s) => s.continueWatching);
  const heroMovie = trending?.results?.[0];

  const sectionVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="dark:bg-dark-bg bg-light-bg">
      {/* Hero Section */}
      <HeroSection movie={heroMovie} isLoading={trendingLoading} />

      {/* Carousels */}
      <div className="relative z-10 -mt-20 space-y-10 md:space-y-14 px-4 md:px-8 lg:px-12 max-w-[1600px] mx-auto pb-16">
        {/* Continue Watching */}
        {continueWatching.length > 0 && (
          <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
            <MovieCarousel
              title="Continue Watching"
              emoji="▶️"
              movies={continueWatching}
            />
          </motion.section>
        )}

        {/* Trending */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="Trending Now"
            emoji="🔥"
            movies={trending?.results}
            isLoading={trendingLoading}
            link="/browse?sort=popularity.desc"
          />
        </motion.section>

        {/* New Releases */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="New Releases"
            emoji="✨"
            movies={nowPlaying?.results}
            isLoading={nowPlayingLoading}
            link="/browse?sort=release_date.desc"
          />
        </motion.section>

        {/* Top Rated */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="Top Rated"
            emoji="⭐"
            movies={topRated?.results}
            isLoading={topRatedLoading}
            link="/browse?sort=vote_average.desc"
          />
        </motion.section>

        {/* Coming Soon */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="Coming Soon"
            emoji="🎬"
            movies={upcoming?.results}
            isLoading={upcomingLoading}
          />
        </motion.section>

        {/* Action */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="Action"
            emoji="💥"
            movies={action?.results}
            isLoading={actionLoading}
            link="/browse?genre=28"
          />
        </motion.section>

        {/* Drama */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="Drama"
            emoji="🎭"
            movies={drama?.results}
            isLoading={dramaLoading}
            link="/browse?genre=18"
          />
        </motion.section>

        {/* Sci-Fi */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="Sci-Fi"
            emoji="🚀"
            movies={sciFi?.results}
            isLoading={sciFiLoading}
            link="/browse?genre=878"
          />
        </motion.section>

        {/* Horror */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="Horror"
            emoji="👻"
            movies={horror?.results}
            isLoading={horrorLoading}
            link="/browse?genre=27"
          />
        </motion.section>

        {/* Comedy */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="Comedy"
            emoji="😂"
            movies={comedy?.results}
            isLoading={comedyLoading}
            link="/browse?genre=35"
          />
        </motion.section>

        {/* Documentaries */}
        <motion.section variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}>
          <MovieCarousel
            title="Documentaries"
            emoji="📹"
            movies={docs?.results}
            isLoading={docsLoading}
            link="/browse?genre=99"
          />
        </motion.section>
      </div>
    </div>
  );
}
