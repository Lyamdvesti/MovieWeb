import React from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import Toast from '../ui/Toast';
import Modal from '../ui/Modal';
import SearchModal from '../ui/SearchModal';
import ContinueWatchingBar from '../ui/ContinueWatchingBar';

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col dark:bg-dark-bg bg-light-bg transition-colors duration-300">
      <Navbar />
      
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="flex-1"
        >
          {children}
        </motion.main>
      </AnimatePresence>

      <Footer />
      
      {/* Global overlays */}
      <Toast />
      <Modal />
      <SearchModal />
      <ContinueWatchingBar />
    </div>
  );
}
