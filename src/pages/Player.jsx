import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiArrowLeft, HiPlay, HiPause, HiVolumeUp, HiVolumeOff, HiRewind, HiFastForward, HiCog, HiX } from 'react-icons/hi';
import { BsFullscreen, BsChevronRight } from 'react-icons/bs';
import { useMovieDetails } from '../hooks/useTMDB';
import { getPosterUrl, getBackdropUrl, FALLBACK_BACKDROP, FALLBACK_POSTER } from '../config/tmdb';
import { getTrailerKey } from '../services/tmdbApi';
import { logWatchEvent } from '../services/tracking';
import useWatchlistStore from '../stores/watchlistStore';
import useAuthStore from '../stores/authStore';
import useUIStore from '../stores/uiStore';

export default function Player() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, authReady } = useAuthStore();
  const addToast = useUIStore((s) => s.addToast);
  const { data: movie, isLoading, isError } = useMovieDetails(id);
  const updateProgress = useWatchlistStore((s) => s.updateProgress);

  // Trailers are gated behind an account. Wait for the initial session
  // check (authReady) before deciding — otherwise a signed-in user gets
  // bounced on a hard refresh, since isAuthenticated defaults to false.
  useEffect(() => {
    if (authReady && !isAuthenticated) {
      addToast({ type: 'info', message: 'Create a free account to watch trailers', title: 'Sign in required' });
      navigate(`/signin?next=${encodeURIComponent(`/player/${id}`)}`, { replace: true });
    }
  }, [authReady, isAuthenticated, id, navigate, addToast]);

  const [controlsVisible, setControlsVisible] = useState(true);
  const [playerState, setPlayerState] = useState(-1); // YouTube IFrame API states: -1 unstarted, 1 playing, 2 paused
  const [isMuted, setIsMuted] = useState(true); // starts muted so autoplay is allowed by browsers
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showUpNext, setShowUpNext] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState('1x');
  const hideTimerRef = useRef(null);
  const iframeRef = useRef(null);
  const lastProgressSaveRef = useRef(0);
  const loggedPlayRef = useRef(null);
  const loggedCompleteRef = useRef(null);

  const trailerKey = movie ? getTrailerKey(movie.videos) : null;
  const similar = movie?.similar?.results?.slice(0, 6) || [];
  const isPlaying = playerState === 1;

  // Record a "play" watch event once per movie (for admin analytics).
  useEffect(() => {
    if (movie?.id && trailerKey && loggedPlayRef.current !== movie.id) {
      loggedPlayRef.current = movie.id;
      logWatchEvent({ movie, eventType: 'play' });
    }
  }, [movie, trailerKey]);

  // Send a command to the real YouTube player via its postMessage protocol
  const postCommand = useCallback((func, args = []) => {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  }, []);

  const handleIframeLoad = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
  }, []);

  // Receive real playback state (currentTime/duration/playerState) from the YouTube iframe
  useEffect(() => {
    const handleMessage = (e) => {
      if (!e.origin.includes('youtube.com')) return;
      let data;
      try { data = JSON.parse(e.data); } catch { return; }
      if (data.event === 'infoDelivery' && data.info) {
        if (typeof data.info.currentTime === 'number') setCurrentTime(data.info.currentTime);
        if (typeof data.info.duration === 'number' && data.info.duration > 0) setDuration(data.info.duration);
        if (typeof data.info.playerState === 'number') setPlayerState(data.info.playerState);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Auto-hide controls
  const resetHideTimer = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setControlsVisible(false), 3000);
  }, []);

  useEffect(() => {
    resetHideTimer();
    return () => { if (hideTimerRef.current) clearTimeout(hideTimerRef.current); };
  }, [resetHideTimer]);

  // Track real trailer-watching progress against the movie's actual runtime for "Continue Watching"
  useEffect(() => {
    if (!movie || duration <= 0) return;
    const now = Date.now();
    if (now - lastProgressSaveRef.current < 1000) return;
    lastProgressSaveRef.current = now;
    const ratio = Math.min(currentTime / duration, 1);
    if (ratio < 1) updateProgress(movie, ratio, movie.runtime || 120);
    if (ratio >= 0.95 && loggedCompleteRef.current !== movie.id) {
      loggedCompleteRef.current = movie.id;
      logWatchEvent({ movie, eventType: 'complete', progress: ratio });
    }
  }, [currentTime, duration, movie, updateProgress]);

  const togglePlay = useCallback(() => {
    postCommand(isPlaying ? 'pauseVideo' : 'playVideo');
  }, [isPlaying, postCommand]);

  const toggleMute = useCallback(() => {
    postCommand(isMuted ? 'unMute' : 'mute');
    setIsMuted((m) => !m);
  }, [isMuted, postCommand]);

  const seekBy = useCallback((deltaSeconds) => {
    postCommand('seekTo', [Math.max(0, Math.min(duration, currentTime + deltaSeconds)), true]);
  }, [postCommand, duration, currentTime]);

  const setSpeed = useCallback((label, rate) => {
    postCommand('setPlaybackRate', [rate]);
    setPlaybackSpeed(label);
    setShowSpeedMenu(false);
  }, [postCommand]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e) => {
      switch (e.key) {
        case ' ': case 'k': e.preventDefault(); togglePlay(); break;
        case 'f': document.documentElement.requestFullscreen?.(); break;
        case 'm': toggleMute(); break;
        case 'ArrowLeft': seekBy(-10); break;
        case 'ArrowRight': seekBy(10); break;
        case 'Escape': navigate(-1); break;
      }
      resetHideTimer();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [navigate, resetHideTimer, togglePlay, toggleMute, seekBy]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? currentTime / duration : 0;

  if (!authReady || !isAuthenticated || isLoading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-[100]">
        <div className="w-10 h-10 border-3 border-gravity-gold/30 border-t-gravity-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (isError || !trailerKey) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-[100] px-4">
        <img src={getBackdropUrl(movie?.backdrop_path) || FALLBACK_BACKDROP} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm" />
        <div className="relative z-10 text-center">
          <p className="text-6xl mb-6">{isError ? '📡' : '🎬'}</p>
          <h2 className="text-2xl font-display font-bold text-white mb-2">{movie?.title || 'Movie'}</h2>
          <p className="text-white/50 mb-8">
            {isError ? 'We couldn’t load this title right now. Please try again later.' : 'Trailer not available for this title'}
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate(-1)} className="btn-primary"><HiArrowLeft className="w-5 h-5" /> Go Back</button>
            <Link to={`/movie/${id}`} className="btn-secondary">View Details</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-[100] cursor-none" onMouseMove={resetHideTimer} onClick={resetHideTimer}>
      {/* YouTube Player */}
      <div className="absolute inset-0">
        <iframe
          ref={iframeRef}
          onLoad={handleIframeLoad}
          src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&loop=1&playlist=${trailerKey}&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&showinfo=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
          className="w-full h-full"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          title={movie?.title}
          style={{ border: 0, pointerEvents: 'none' }}
        />
      </div>

      {/* Custom Controls Overlay */}
      <AnimatePresence>
        {controlsVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-10 cursor-default"
          >
            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 p-4 md:p-6 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent">
              <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/80 hover:text-white transition-colors">
                <HiArrowLeft className="w-6 h-6" />
                <span className="hidden md:inline font-medium">Back</span>
              </button>
              <h2 className="text-white font-display font-semibold text-sm md:text-base truncate max-w-md text-center">
                {movie?.title}
              </h2>
              <button onClick={() => setShowUpNext(!showUpNext)} className="text-white/60 hover:text-white transition-colors text-sm flex items-center gap-1">
                Up Next <BsChevronRight className={`w-4 h-4 transition-transform ${showUpNext ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Center Play/Pause */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="flex items-center gap-12">
                <button onClick={() => seekBy(-10)} className="pointer-events-auto w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors">
                  <HiRewind className="w-6 h-6" />
                </button>
                <button onClick={togglePlay} className="pointer-events-auto w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/30 transition-all hover:scale-110">
                  {isPlaying ? <HiPause className="w-8 h-8 md:w-10 md:h-10" /> : <HiPlay className="w-8 h-8 md:w-10 md:h-10 ml-1" />}
                </button>
                <button onClick={() => seekBy(10)} className="pointer-events-auto w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors">
                  <HiFastForward className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-black/80 to-transparent">
              {/* Progress Bar */}
              <div className="group mb-4 cursor-pointer" onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = (e.clientX - rect.left) / rect.width;
                postCommand('seekTo', [ratio * duration, true]);
              }}>
                <div className="w-full h-1 group-hover:h-2 transition-all rounded-full bg-white/20 overflow-hidden">
                  <div className="h-full bg-gravity-gold rounded-full transition-all relative" style={{ width: `${progress * 100}%` }}>
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-gravity-gold opacity-0 group-hover:opacity-100 transition-opacity shadow-lg" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button onClick={togglePlay} className="text-white hover:text-gravity-gold transition-colors">
                    {isPlaying ? <HiPause className="w-6 h-6" /> : <HiPlay className="w-6 h-6" />}
                  </button>
                  <button onClick={toggleMute} className="text-white hover:text-gravity-gold transition-colors">
                    {isMuted ? <HiVolumeOff className="w-6 h-6" /> : <HiVolumeUp className="w-6 h-6" />}
                  </button>
                  <span className="text-white/60 text-xs md:text-sm font-mono">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-2 md:gap-3">
                  {/* Speed */}
                  <div className="relative">
                    <button onClick={() => setShowSpeedMenu(!showSpeedMenu)} className="text-white/60 hover:text-white text-xs md:text-sm font-medium transition-colors px-2 py-1 rounded hover:bg-white/10">
                      {playbackSpeed}
                    </button>
                    {showSpeedMenu && (
                      <div className="absolute bottom-full right-0 mb-2 py-2 rounded-xl bg-black/90 backdrop-blur-xl border border-white/10 shadow-2xl min-w-[100px]">
                        {[['0.5x', 0.5], ['0.75x', 0.75], ['1x', 1], ['1.25x', 1.25], ['1.5x', 1.5], ['2x', 2]].map(([label, rate]) => (
                          <button key={label} onClick={() => setSpeed(label, rate)}
                            className={`w-full px-4 py-1.5 text-sm text-left hover:bg-white/10 transition-colors ${label === playbackSpeed ? 'text-gravity-gold' : 'text-white/70'}`}>
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button onClick={() => document.documentElement.requestFullscreen?.()} className="text-white/60 hover:text-white transition-colors">
                    <BsFullscreen className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Up Next Panel */}
      <AnimatePresence>
        {showUpNext && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="absolute top-0 right-0 bottom-0 w-80 bg-black/90 backdrop-blur-xl border-l border-white/10 z-20 overflow-y-auto scrollbar-thin"
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-white text-sm">Up Next</h3>
                <button onClick={() => setShowUpNext(false)} className="text-white/40 hover:text-white"><HiX className="w-5 h-5" /></button>
              </div>
              <div className="space-y-3">
                {similar.map((m) => (
                  <Link key={m.id} to={`/player/${m.id}`} onClick={() => setShowUpNext(false)}
                    className="flex gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors">
                    <img src={getPosterUrl(m.poster_path, 'w200') || FALLBACK_POSTER} alt={m.title} loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_POSTER; }} className="w-16 h-24 rounded-lg object-cover flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium line-clamp-2">{m.title}</p>
                      <p className="text-white/40 text-xs mt-1">{m.release_date?.split('-')[0]}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
