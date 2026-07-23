import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { HiUsers, HiFilm, HiPlay, HiClock } from 'react-icons/hi';
import useAuthStore from '../stores/authStore';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getPosterUrl, FALLBACK_POSTER } from '../config/tmdb';
import useSeo from '../hooks/useSeo';

// Fetches everything the dashboard shows. RLS guarantees this returns data
// ONLY if the caller's account has role='admin' — otherwise the arrays are
// empty even if someone reaches this page.
async function fetchAdminData() {
  if (!supabase) return null;
  const [profilesRes, eventsRes] = await Promise.all([
    // === HTTP-метод: GET — прочитать список всех пользователей (.select() шлёт GET) ===
    supabase.from('profiles').select('id, email, display_name, role, plan, created_at').order('created_at', { ascending: false }),
    // === HTTP-метод: GET — прочитать события просмотров для дашборда (.select() шлёт GET) ===
    supabase.from('watch_events').select('id, user_id, movie_id, movie_title, poster_path, event_type, progress, created_at').order('created_at', { ascending: false }).limit(500),
  ]);
  if (profilesRes.error) throw profilesRes.error;
  if (eventsRes.error) throw eventsRes.error;
  return { profiles: profilesRes.data || [], events: eventsRes.data || [] };
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="p-5 rounded-2xl dark:bg-dark-card bg-light-card border dark:border-white/5 border-black/5">
      <Icon className={`w-6 h-6 ${color} mb-2`} />
      <p className="text-2xl font-display font-bold dark:text-white text-dark-bg">{value}</p>
      <p className="text-xs dark:text-white/40 text-dark-bg/40 mt-1">{label}</p>
    </div>
  );
}

function timeAgo(iso) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function Admin() {
  useSeo({ title: 'Admin' });
  const { user, isAuthenticated, isAdmin } = useAuthStore();

  const enabled = isSupabaseConfigured && isAuthenticated && isAdmin;
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-data'],
    queryFn: fetchAdminData,
    enabled,
    staleTime: 1000 * 30,
  });

  // --- Access control (UX layer; the real gate is RLS in the database) ---
  if (!isSupabaseConfigured) {
    return (
      <Gate title="Admin panel not configured"
        message="Supabase isn’t set up yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, run supabase/schema.sql, and mark your account as admin. See README." />
    );
  }
  if (!isAuthenticated) {
    return <Gate title="Sign in required" message="You must be signed in as an administrator to view this page." cta />;
  }
  if (!isAdmin) {
    return (
      <Gate title="Access denied"
        message="Your account doesn’t have administrator access. This area is restricted." />
    );
  }

  const profiles = data?.profiles || [];
  const events = data?.events || [];

  // Aggregate "top watched" from the recent events window.
  const topMap = new Map();
  for (const e of events) {
    const key = e.movie_id;
    const cur = topMap.get(key) || { title: e.movie_title, poster: e.poster_path, count: 0 };
    cur.count += 1;
    topMap.set(key, cur);
  }
  const topMovies = [...topMap.values()].sort((a, b) => b.count - a.count).slice(0, 8);

  const activeUserIds = new Set(events.map((e) => e.user_id));

  return (
    <div className="pt-24 pb-16 px-4 md:px-8 lg:px-12 max-w-[1400px] mx-auto min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <span className="badge-gold text-xs">ADMIN</span>
        <h1 className="text-3xl md:text-4xl font-display font-bold dark:text-white text-dark-bg mt-2">Dashboard</h1>
        <p className="dark:text-white/50 text-dark-bg/50 text-sm mt-1">Signed in as {user?.email}</p>
      </motion.div>

      {isLoading && (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-3 border-gravity-gold/30 border-t-gravity-gold rounded-full animate-spin" />
        </div>
      )}

      {isError && (
        <p className="text-red-400 text-sm py-10">Failed to load admin data. Check your Supabase RLS policies and that this account is an admin.</p>
      )}

      {!isLoading && !isError && (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <StatCard icon={HiUsers} label="Total Users" value={profiles.length} color="text-gravity-gold" />
            <StatCard icon={HiPlay} label="Watch Events" value={events.length} color="text-nebula-purple" />
            <StatCard icon={HiClock} label="Active Viewers" value={activeUserIds.size} color="text-blue-400" />
            <StatCard icon={HiFilm} label="Unique Titles" value={topMap.size} color="text-emerald-400" />
          </div>

          {/* Top watched */}
          {topMovies.length > 0 && (
            <section className="mb-10">
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Most Watched</h2>
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                {topMovies.map((m, i) => (
                  <div key={i} className="flex-shrink-0 w-32">
                    <img src={getPosterUrl(m.poster, 'w200') || FALLBACK_POSTER} alt={m.title}
                      onError={(e) => { e.currentTarget.src = FALLBACK_POSTER; }}
                      className="w-32 h-48 rounded-xl object-cover mb-2" />
                    <p className="text-xs font-medium dark:text-white text-dark-bg line-clamp-1">{m.title}</p>
                    <p className="text-xs text-gravity-gold">{m.count} plays</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Users table */}
            <section className="p-5 rounded-2xl dark:bg-dark-card bg-light-card border dark:border-white/5 border-black/5">
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Users ({profiles.length})</h2>
              <div className="overflow-x-auto max-h-[420px] scrollbar-thin">
                <table className="w-full text-sm">
                  <thead className="text-left dark:text-white/40 text-dark-bg/40 text-xs uppercase">
                    <tr><th className="py-2 pr-3">User</th><th className="py-2 pr-3">Plan</th><th className="py-2 pr-3">Role</th><th className="py-2">Joined</th></tr>
                  </thead>
                  <tbody>
                    {profiles.map((p) => (
                      <tr key={p.id} className="border-t dark:border-white/5 border-black/5">
                        <td className="py-2 pr-3">
                          <p className="dark:text-white text-dark-bg">{p.display_name || '—'}</p>
                          <p className="dark:text-white/40 text-dark-bg/40 text-xs">{p.email}</p>
                        </td>
                        <td className="py-2 pr-3 capitalize dark:text-white/70 text-dark-bg/70">{p.plan}</td>
                        <td className="py-2 pr-3">
                          <span className={p.role === 'admin' ? 'text-gravity-gold' : 'dark:text-white/50 text-dark-bg/50'}>{p.role}</span>
                        </td>
                        <td className="py-2 dark:text-white/40 text-dark-bg/40 text-xs">{new Date(p.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent activity */}
            <section className="p-5 rounded-2xl dark:bg-dark-card bg-light-card border dark:border-white/5 border-black/5">
              <h2 className="text-lg font-display font-semibold dark:text-white text-dark-bg mb-4">Recent Activity</h2>
              <div className="space-y-2 max-h-[420px] overflow-y-auto scrollbar-thin">
                {events.slice(0, 60).map((e) => (
                  <div key={e.id} className="flex items-center justify-between text-sm py-1.5 border-b dark:border-white/5 border-black/5">
                    <div className="min-w-0">
                      <span className="dark:text-white text-dark-bg line-clamp-1">{e.movie_title || `#${e.movie_id}`}</span>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`text-xs ${e.event_type === 'complete' ? 'text-emerald-400' : 'text-gravity-gold'}`}>{e.event_type}</span>
                      <span className="dark:text-white/30 text-dark-bg/30 text-xs">{timeAgo(e.created_at)}</span>
                    </div>
                  </div>
                ))}
                {events.length === 0 && <p className="dark:text-white/40 text-dark-bg/40 text-sm py-8 text-center">No watch activity yet.</p>}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function Gate({ title, message, cta }) {
  return (
    <div className="min-h-screen flex items-center justify-center pt-20 px-4 dark:bg-dark-bg bg-light-bg">
      <div className="text-center max-w-md">
        <p className="text-6xl mb-4">🔒</p>
        <h2 className="text-2xl font-display font-bold dark:text-white text-dark-bg mb-2">{title}</h2>
        <p className="dark:text-white/50 text-dark-bg/50 mb-6 text-sm leading-relaxed">{message}</p>
        {cta && <Link to="/signin" className="btn-primary mx-auto">Sign In</Link>}
      </div>
    </div>
  );
}
