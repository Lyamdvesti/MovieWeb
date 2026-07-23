import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiClock, HiStar, HiCollection, HiFilm, HiPlay, HiCamera } from 'react-icons/hi';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import MovieCard from '../components/ui/MovieCard';
import useAuthStore from '../stores/authStore';
import useWatchlistStore from '../stores/watchlistStore';
import { GENRE_MAP } from '../config/tmdb';

const COLORS = ['#E8C547', '#7B61FF', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];

const TABS = ['Overview', 'Watchlist', 'History', 'Ratings', 'Stats'];

export default function Profile() {
  const { isAuthenticated, user } = useAuthStore();
  const { watchlist, watchHistory, continueWatching, ratings, getStats } = useWatchlistStore();
  const [activeTab, setActiveTab] = useState('Overview');

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 dark:bg-dark-bg bg-light-bg">
        <div className="text-center">
          <p className="text-6xl mb-4">🔒</p>
          <h2 className="text-2xl font-display font-bold dark:text-white text-dark-bg mb-2">Sign In Required</h2>
          <p className="dark:text-white/50 text-dark-bg/50 mb-6">Please sign in to view your profile</p>
          <Link to="/signin" className="btn-primary mx-auto">Sign In</Link>
        </div>
      </div>
    );
  }

  const stats = getStats();
  const planColors = { basic: 'badge-purple', standard: 'badge-purple', premium: 'badge-gold' };

  const genreData = Object.entries(stats.genreCounts).map(([id, count]) => ({
    name: GENRE_MAP[id] || 'Other', value: count,
  })).sort((a, b) => b.value - a.value).slice(0, 6);

  const monthlyData = [
    { month: 'Jan', movies: 4 }, { month: 'Feb', movies: 7 }, { month: 'Mar', movies: 3 },
    { month: 'Apr', movies: 8 }, { month: 'May', movies: 5 }, { month: 'Jun', movies: 9 },
  ];

  const ratedMovies = Object.entries(ratings).map(([id, r]) => ({
    movieId: id,
    ...r,
    movie: [...watchHistory, ...watchlist].find((m) => m.id === Number(id)),
  })).filter((r) => r.movie);

  return (
    <div className="pt-24 pb-16 px-4 md:px-8 lg:px-12 max-w-[1400px] mx-auto min-h-screen">
      {/* Profile Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-10 p-6 md:p-8 rounded-3xl dark:bg-dark-card bg-light-card border dark:border-white/5 border-black/5">
        <div className="relative group">
          <div className="w-24 h-24 md:w-28 md:h-28 rounded-full dark:bg-gradient-to-br dark:from-gravity-gold/20 dark:to-nebula-purple/20 bg-gradient-to-br from-gravity-gold/10 to-nebula-purple/10 flex items-center justify-center border-2 border-gravity-gold/30">
            <span className="text-3xl font-display font-bold text-gravity-gold">{user?.displayName?.[0]?.toUpperCase() || 'U'}</span>
          </div>
          <button className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <HiCamera className="w-6 h-6 text-white" />
          </button>
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-2xl font-display font-bold dark:text-white text-dark-bg">{user?.displayName}</h1>
          <p className="dark:text-white/40 text-dark-bg/40 text-sm mb-2">{user?.email}</p>
          <span className={`${planColors[user?.plan] || 'badge-gold'} capitalize`}>{user?.plan || 'Premium'} Plan</span>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 overflow-x-auto scrollbar-hide p-1 dark:bg-white/5 bg-black/5 rounded-2xl">
        {TABS.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all
              ${activeTab === tab ? 'bg-gravity-gold text-dark-bg shadow-lg' : 'dark:text-white/60 text-dark-bg/60 hover:dark:text-white hover:text-dark-bg'}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {activeTab === 'Overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Hours Watched', value: stats.hoursWatched, icon: HiClock, color: 'text-gravity-gold' },
                { label: 'Movies Watched', value: stats.totalWatched, icon: HiFilm, color: 'text-nebula-purple' },
                { label: 'Watchlist', value: stats.totalWatchlist, icon: HiCollection, color: 'text-blue-400' },
                { label: 'Ratings', value: stats.totalRated, icon: HiStar, color: 'text-amber-400' },
              ].map((stat) => (
                <div key={stat.label} className="p-5 rounded-2xl dark:bg-dark-card bg-light-card border dark:border-white/5 border-black/5">
                  <stat.icon className={`w-6 h-6 ${stat.color} mb-2`} />
                  <p className="text-2xl font-display font-bold dark:text-white text-dark-bg">{stat.value}</p>
                  <p className="text-xs dark:text-white/40 text-dark-bg/40 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Continue Watching */}
            {continueWatching.length > 0 && (
              <div>
                <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4 flex items-center gap-2">
                  <HiPlay className="w-5 h-5 text-gravity-gold" /> Continue Watching
                </h2>
                <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-4">
                  {continueWatching.map((m) => <MovieCard key={m.id} movie={m} />)}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Watchlist' && (
          <div>
            {watchlist.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {watchlist.map((m, idx) => <MovieCard key={m.id} movie={m} index={idx} />)}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-6xl mb-4">📋</p>
                <p className="text-xl font-display font-bold dark:text-white text-dark-bg mb-2">Watchlist is empty</p>
                <p className="dark:text-white/50 text-dark-bg/50 text-sm mb-6">Start adding movies to your watchlist</p>
                <Link to="/browse" className="btn-primary mx-auto">Browse Movies</Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 'History' && (
          <div>
            {watchHistory.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {watchHistory.map((m, idx) => <MovieCard key={`${m.id}-${idx}`} movie={m} index={idx} />)}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-6xl mb-4">📺</p>
                <p className="text-xl font-display font-bold dark:text-white text-dark-bg">No watch history yet</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Ratings' && (
          <div>
            {ratedMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {ratedMovies.map((r, idx) => <MovieCard key={r.movieId} movie={r.movie} index={idx} />)}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-6xl mb-4">⭐</p>
                <p className="text-xl font-display font-bold dark:text-white text-dark-bg">No ratings yet</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Stats' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Genre Chart */}
            <div className="p-6 rounded-2xl dark:bg-dark-card bg-light-card border dark:border-white/5 border-black/5">
              <h3 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Favorite Genres</h3>
              {genreData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={genreData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={3}>
                      {genreData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="dark:text-white/40 text-dark-bg/40 text-center py-10">Watch more movies to see your genre breakdown</p>}
              <div className="flex flex-wrap gap-2 mt-4">
                {genreData.map((g, i) => (
                  <span key={g.name} className="flex items-center gap-1.5 text-xs dark:text-white/60 text-dark-bg/60">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    {g.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Monthly Activity */}
            <div className="p-6 rounded-2xl dark:bg-dark-card bg-light-card border dark:border-white/5 border-black/5">
              <h3 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Monthly Activity</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyData}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#1A1A2E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
                  <Bar dataKey="movies" fill="#E8C547" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
