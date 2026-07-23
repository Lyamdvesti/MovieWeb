import { supabase, isSupabaseConfigured } from '../lib/supabase';

/**
 * Records a watch event to Supabase (for the admin analytics dashboard).
 * No-ops when Supabase isn't configured or nobody is logged in. RLS ensures
 * a user can only write rows for themselves.
 */
export async function logWatchEvent({ movie, eventType = 'play', progress = null }) {
  if (!isSupabaseConfigured || !supabase || !movie?.id) return;
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    // === HTTP-метод: POST — создать запись о просмотре (.insert() шлёт POST) ===
    await supabase.from('watch_events').insert({
      user_id: user.id,
      movie_id: movie.id,
      movie_title: movie.title,
      poster_path: movie.poster_path,
      event_type: eventType,
      progress,
    });
  } catch {
    // Analytics should never break playback — swallow errors.
  }
}
