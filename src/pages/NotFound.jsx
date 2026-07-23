import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useUIStore from '../stores/uiStore';
import useSeo from '../hooks/useSeo';

export default function NotFound() {
  const openSearch = useUIStore((s) => s.openSearch);
  useSeo({ title: 'Page Not Found' });

  // Floating particles
  const particles = Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 5,
    duration: Math.random() * 10 + 10,
  }));

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden dark:bg-dark-bg bg-light-bg">
      {/* Animated Background Particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-gravity-gold"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            opacity: 0.15,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, Math.random() * 20 - 10, 0],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Orbit Ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-5">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          className="w-full h-full rounded-full border-2 border-dashed dark:border-gravity-gold border-gravity-gold/50"
        />
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] opacity-5">
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="w-full h-full rounded-full border-2 border-dashed dark:border-nebula-purple border-nebula-purple/50"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 text-center max-w-lg"
      >
        {/* Astronaut Emoji */}
        <motion.div
          animate={{ y: [0, -15, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-8xl mb-8"
        >
          🧑‍🚀
        </motion.div>

        {/* 404 */}
        <h1 className="text-8xl md:text-9xl font-display font-bold text-gradient-gold mb-4">
          404
        </h1>

        <h2 className="text-2xl md:text-3xl font-display font-bold dark:text-white text-dark-bg mb-4">
          Lost in Space
        </h2>

        <p className="dark:text-white/50 text-dark-bg/50 text-sm md:text-base mb-10 leading-relaxed">
          The page you're looking for has drifted beyond our orbit.
          <br />
          It might have been moved or doesn't exist anymore.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary px-8 py-3.5 justify-center">
            🌍 Return to Earth
          </Link>
          <button onClick={openSearch} className="btn-secondary px-8 py-3.5 justify-center">
            🔍 Search Movies
          </button>
        </div>
      </motion.div>
    </div>
  );
}
