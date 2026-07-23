import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiSearch, HiMenu, HiX, HiUser, HiLogout, HiCog, HiCollection, HiChartBar } from 'react-icons/hi';
import Logo from '../brand/Logo';
import ThemeToggle from '../ui/ThemeToggle';
import useAuthStore from '../../stores/authStore';
import useUIStore from '../../stores/uiStore';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/browse', label: 'Browse' },
  { to: '/pricing', label: 'Pricing' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const profileRef = useRef(null);
  const location = useLocation();
  
  const { isAuthenticated, user, logout, isAdmin } = useAuthStore();
  const openSearch = useUIStore((s) => s.openSearch);

  // Track scroll for blur effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'text-gravity-gold'
        : 'dark:text-white/70 text-dark-bg/70 hover:text-gravity-gold'
    }`;

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-[80] transition-all duration-300 ${
          scrolled
            ? 'dark:bg-dark-bg/80 bg-light-bg/80 backdrop-blur-xl border-b dark:border-white/5 border-black/5 shadow-lg'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between h-16 md:h-18">
            {/* Left: Logo */}
            <Link to="/" className="flex-shrink-0 z-10">
              <Logo size="md" />
            </Link>

            {/* Center: Nav Links (Desktop) */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className={navLinkClass} end={link.to === '/'}>
                  {link.label}
                </NavLink>
              ))}
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 md:gap-3">
              {/* Search */}
              <button
                onClick={openSearch}
                className="w-9 h-9 rounded-full flex items-center justify-center
                  dark:text-white/70 text-dark-bg/70 hover:text-gravity-gold
                  dark:hover:bg-white/5 hover:bg-black/5 transition-all"
                aria-label="Search (Ctrl+K)"
              >
                <HiSearch className="w-5 h-5" />
              </button>

              {/* Theme Toggle */}
              <div className="hidden md:block">
                <ThemeToggle />
              </div>

              {/* Profile / Auth */}
              <div className="relative hidden md:block" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="w-9 h-9 rounded-full overflow-hidden border-2 border-transparent hover:border-gravity-gold/50 transition-colors flex items-center justify-center dark:bg-white/10 bg-black/10"
                >
                  {isAuthenticated && user?.avatar ? (
                    <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <HiUser className="w-5 h-5 dark:text-white/70 text-dark-bg/70" />
                  )}
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 8 }}
                      className="absolute right-0 mt-2 w-56 rounded-xl dark:bg-dark-card bg-light-surface
                        border dark:border-white/10 border-black/10 shadow-2xl overflow-hidden py-2"
                    >
                      {isAuthenticated ? (
                        <>
                          <div className="px-4 py-2 border-b dark:border-white/5 border-black/5">
                            <p className="font-semibold text-sm dark:text-white text-dark-bg">{user?.displayName}</p>
                            <p className="text-xs dark:text-white/40 text-dark-bg/40">{user?.email}</p>
                          </div>
                          <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm dark:text-white/70 text-dark-bg/70 dark:hover:bg-white/5 hover:bg-black/5 hover:text-gravity-gold transition-colors">
                            <HiCollection className="w-4 h-4" /> My Profile
                          </Link>
                          <Link to="/settings" className="flex items-center gap-3 px-4 py-2.5 text-sm dark:text-white/70 text-dark-bg/70 dark:hover:bg-white/5 hover:bg-black/5 hover:text-gravity-gold transition-colors">
                            <HiCog className="w-4 h-4" /> Settings
                          </Link>
                          {isAdmin && (
                            <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gravity-gold dark:hover:bg-white/5 hover:bg-black/5 transition-colors">
                              <HiChartBar className="w-4 h-4" /> Admin Dashboard
                            </Link>
                          )}
                          <hr className="dark:border-white/5 border-black/5 my-1" />
                          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 dark:hover:bg-white/5 hover:bg-black/5 transition-colors">
                            <HiLogout className="w-4 h-4" /> Sign Out
                          </button>
                        </>
                      ) : (
                        <>
                          <Link to="/signin" className="flex items-center gap-3 px-4 py-2.5 text-sm dark:text-white/70 text-dark-bg/70 dark:hover:bg-white/5 hover:bg-black/5 hover:text-gravity-gold transition-colors">
                            Sign In
                          </Link>
                          <Link to="/signup" className="flex items-center gap-3 px-4 py-2.5 text-sm dark:text-white/70 text-dark-bg/70 dark:hover:bg-white/5 hover:bg-black/5 hover:text-gravity-gold transition-colors">
                            Create Account
                          </Link>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden w-9 h-9 rounded-full flex items-center justify-center dark:text-white text-dark-bg"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed inset-0 z-[75] md:hidden"
          >
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
            <div className="absolute right-0 top-0 bottom-0 w-72 dark:bg-dark-surface bg-light-surface border-l dark:border-white/10 border-black/10 shadow-2xl">
              <div className="pt-20 px-6 space-y-2">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `block px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                        isActive ? 'text-gravity-gold dark:bg-white/5 bg-black/5' : 'dark:text-white/70 text-dark-bg/70 dark:hover:bg-white/5 hover:bg-black/5'
                      }`
                    }
                    end={link.to === '/'}
                  >
                    {link.label}
                  </NavLink>
                ))}
                <hr className="dark:border-white/10 border-black/10 my-4" />
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" className="block px-4 py-3 rounded-xl dark:text-white/70 text-dark-bg/70 dark:hover:bg-white/5 hover:bg-black/5">Profile</Link>
                    <Link to="/settings" className="block px-4 py-3 rounded-xl dark:text-white/70 text-dark-bg/70 dark:hover:bg-white/5 hover:bg-black/5">Settings</Link>
                    {isAdmin && <Link to="/admin" className="block px-4 py-3 rounded-xl text-gravity-gold dark:hover:bg-white/5 hover:bg-black/5">Admin Dashboard</Link>}
                    <button onClick={logout} className="w-full text-left px-4 py-3 rounded-xl text-red-400 dark:hover:bg-white/5 hover:bg-black/5">Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link to="/signin" className="block px-4 py-3 rounded-xl dark:text-white/70 text-dark-bg/70 dark:hover:bg-white/5 hover:bg-black/5">Sign In</Link>
                    <Link to="/signup" className="block px-4 py-3 rounded-xl text-gravity-gold dark:hover:bg-white/5 hover:bg-black/5">Create Account</Link>
                  </>
                )}
                <div className="pt-4">
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
