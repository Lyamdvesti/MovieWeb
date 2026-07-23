import { createClient } from '@supabase/supabase-js';

// These are PUBLIC by design — the anon key is meant to live in the browser.
// All real access control is enforced by Row Level Security (RLS) policies in
// the database (see supabase/schema.sql), not by hiding this key.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** True only when both Supabase env vars are set. */
export const isSupabaseConfigured = Boolean(url && anonKey);

/**
 * The Supabase client, or null if the project isn't configured yet. Consumers
 * must handle null so the app still runs before Supabase is wired up.
 */
export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;
