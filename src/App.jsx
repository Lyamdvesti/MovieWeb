import React, { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import useThemeStore from './stores/themeStore';
import useAuthStore from './stores/authStore';


// Route-level code splitting: only the Home route + shell load up front.
// Heavier / less-visited routes (charts, player, auth) load on demand.
const Browse = lazy(() => import('./pages/Browse'));
const MovieDetail = lazy(() => import('./pages/MovieDetail'));
const Player = lazy(() => import('./pages/Player'));
const Search = lazy(() => import('./pages/Search'));
const SignIn = lazy(() => import('./pages/auth/SignIn'));
const SignUp = lazy(() => import('./pages/auth/SignUp'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const Profile = lazy(() => import('./pages/Profile'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Settings = lazy(() => import('./pages/Settings'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center dark:bg-dark-bg bg-light-bg">
      <div className="w-10 h-10 border-3 border-gravity-gold/30 border-t-gravity-gold rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  const initTheme = useThemeStore((s) => s.initTheme);
  const initAuth = useAuthStore((s) => s.init);
  const location = useLocation();

  useEffect(() => {
    initTheme();
    initAuth();
  }, [initTheme, initAuth]);

  const routeContent = (
    <Suspense fallback={<RouteFallback />}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/movie/:id" element={<MovieDetail />} />
        <Route path="/search" element={<Search />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );

  return (
    <Routes>
      <Route
        path="/player/:id"
        element={
          <Suspense fallback={<RouteFallback />}>
            <Player />
          </Suspense>
        }
      />
      <Route path="*" element={<Layout>{routeContent}</Layout>} />
    </Routes>
  );
}
