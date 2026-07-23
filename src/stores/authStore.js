import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

// Shapes a Supabase auth user + profile row into the app's user object.
function toUser(authUser, profile) {
  return {
    id: authUser.id,
    email: authUser.email,
    displayName:
      profile?.display_name ||
      authUser.user_metadata?.display_name ||
      authUser.email?.split('@')[0],
    avatar: profile?.avatar_url || null,
    role: profile?.role || 'user',
    plan: profile?.plan || 'basic',
  };
}

async function loadProfile(userId) {
  if (!supabase) return null;
  // === HTTP-метод: GET — прочитать строку профиля (.select() шлёт GET) ===
  const { data } = await supabase
    .from('profiles')
    .select('display_name, role, plan, avatar_url')
    .eq('id', userId)
    .maybeSingle();
  return data;
}

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isAdmin: false,
      // False until the initial session check (below) finishes. Route guards
      // must wait for this instead of trusting isAuthenticated=false at
      // mount, or a signed-in user gets bounced on a hard refresh.
      authReady: false,

      // Called once on app start. With Supabase, restores the real session and
      // keeps it in sync; without Supabase, it's a harmless no-op.
      init: async () => {
        if (!isSupabaseConfigured || !supabase) {
          set({ authReady: true });
          return;
        }
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const profile = await loadProfile(session.user.id);
          const user = toUser(session.user, profile);
          set({ user, isAuthenticated: true, isAdmin: user.role === 'admin', authReady: true });
        } else {
          set({ authReady: true });
        }
        supabase.auth.onAuthStateChange(async (_event, sess) => {
          if (sess?.user) {
            const profile = await loadProfile(sess.user.id);
            const user = toUser(sess.user, profile);
            set({ user, isAuthenticated: true, isAdmin: user.role === 'admin' });
          } else {
            set({ user: null, isAuthenticated: false, isAdmin: false });
          }
        });
      },

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          if (isSupabaseConfigured && supabase) {
            // === HTTP-метод: POST — вход в аккаунт (auth-эндпоинт принимает POST) ===
            const { data, error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            const profile = await loadProfile(data.user.id);
            const user = toUser(data.user, profile);
            set({ user, isAuthenticated: true, isAdmin: user.role === 'admin', isLoading: false });
            return user;
          }
          // Fallback: simulated login (no backend configured yet)
          await new Promise((r) => setTimeout(r, 800));
          const user = { id: 'usr_' + Date.now(), email, displayName: email.split('@')[0], avatar: null, role: 'user', plan: 'premium' };
          set({ user, isAuthenticated: true, isAdmin: false, isLoading: false });
          return user;
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      register: async (email, password, displayName) => {
        set({ isLoading: true });
        try {
          if (isSupabaseConfigured && supabase) {
            // === HTTP-метод: POST — регистрация нового пользователя (auth-эндпоинт принимает POST) ===
            const { data, error } = await supabase.auth.signUp({
              email,
              password,
              options: { data: { display_name: displayName || email.split('@')[0] } },
            });
            if (error) throw error;
            // If email confirmation is on, there's no session yet.
            if (data.session && data.user) {
              const profile = await loadProfile(data.user.id);
              const user = toUser(data.user, profile);
              set({ user, isAuthenticated: true, isAdmin: user.role === 'admin', isLoading: false });
              return user;
            }
            set({ isLoading: false });
            return { needsConfirmation: true };
          }
          // Fallback: simulated register
          await new Promise((r) => setTimeout(r, 800));
          const user = { id: 'usr_' + Date.now(), email, displayName: displayName || email.split('@')[0], avatar: null, role: 'user', plan: 'basic' };
          set({ user, isAuthenticated: true, isAdmin: false, isLoading: false });
          return user;
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      resetPassword: async (email) => {
        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/signin`,
          });
          if (error) throw error;
          return;
        }
        await new Promise((r) => setTimeout(r, 1200)); // simulated
      },

      logout: async () => {
        if (isSupabaseConfigured && supabase) {
          await supabase.auth.signOut();
        }
        set({ user: null, isAuthenticated: false, isAdmin: false });
      },

      updateProfile: (updates) => {
        const currentUser = get().user;
        if (currentUser) set({ user: { ...currentUser, ...updates } });
      },

      updatePlan: (plan) => {
        const currentUser = get().user;
        if (currentUser) set({ user: { ...currentUser, plan } });
      },
    }),
    {
      name: 'antigravity-auth',
      // Don't persist across reload when Supabase drives sessions — init()
      // rehydrates from the real session instead.
      partialize: (state) =>
        isSupabaseConfigured ? {} : { user: state.user, isAuthenticated: state.isAuthenticated },
    }
  )
);

export default useAuthStore;
