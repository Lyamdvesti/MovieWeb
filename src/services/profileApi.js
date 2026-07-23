import { supabase, isSupabaseConfigured } from '../lib/supabase';

// ============================================================================
// profileApi — рабочие примеры HTTP-методов PUT / PATCH / DELETE.
//
// Все функции безопасны: если Supabase не настроен (нет env-переменных) или
// пользователь не залогинен — они просто ничего не делают и возвращают null,
// поэтому приложение продолжает работать в любом случае.
//
// Под капотом Supabase (PostgREST) сам выбирает HTTP-метод:
//   .update() -> PATCH,  .delete() -> DELETE.
// Для PUT метод указан явно через fetch(..., { method: 'PUT' }).
// ============================================================================

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// === HTTP-метод: PATCH — частичное обновление профиля (меняем ТОЛЬКО переданные поля) ===
export async function patchProfile(userId, changes) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;
  const { data, error } = await supabase
    .from('profiles')      // .update() отправляет HTTP PATCH на /rest/v1/profiles
    .update(changes)
    .eq('id', userId)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

// === HTTP-метод: PUT — полная замена строки профиля (перезаписываем ВСЮ запись целиком) ===
export async function putProfile(userId, fullRow) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;
  // Берём access-токен текущей сессии, чтобы RLS разрешила запись своей строки.
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;

  // PostgREST принимает PUT для замены строки, отобранной по первичному ключу.
  const url = `${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${session.access_token}`,
      Prefer: 'return=representation',
    },
    // В теле — полная строка, включая первичный ключ id.
    body: JSON.stringify({ id: userId, ...fullRow }),
  });
  if (!res.ok) throw new Error(`PUT profile failed: ${res.status}`);
  const rows = await res.json();
  return Array.isArray(rows) ? rows[0] : rows;
}

// === HTTP-метод: DELETE — удаление истории просмотров пользователя ===
export async function deleteWatchHistory(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;
  const { error } = await supabase
    .from('watch_events')  // .delete() отправляет HTTP DELETE на /rest/v1/watch_events
    .delete()
    .eq('user_id', userId);
  if (error) throw error;
  return true;
}
