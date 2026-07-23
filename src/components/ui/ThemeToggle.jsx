import React from 'react';
import { motion } from 'framer-motion';
import { HiSun, HiMoon } from 'react-icons/hi';
import useThemeStore from '../../stores/themeStore';

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <motion.button
      onClick={toggleTheme}
      className={`relative w-10 h-10 rounded-full flex items-center justify-center
        dark:bg-white/5 bg-black/5 dark:hover:bg-white/10 hover:bg-black/10
        border dark:border-white/10 border-black/10
        transition-colors duration-300 focus-ring ${className}`}
      whileTap={{ scale: 0.9 }}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <motion.div
        initial={false}
        animate={{ rotate: isDark ? 0 : 180, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      >
        {isDark ? (
          <HiMoon className="w-5 h-5 text-gravity-gold" />
        ) : (
          <HiSun className="w-5 h-5 text-gravity-gold" />
        )}
      </motion.div>
    </motion.button>
  );
}
