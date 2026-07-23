-- ============================================================================
-- ANTIGRAVITY — Supabase schema, triggers, and Row Level Security (RLS).
-- Run this in the Supabase SQL Editor (Dashboard > SQL > New query > Run).
--
-- SECURITY MODEL
--   * Every logged-in user gets exactly one row in `profiles`.
--   * Regular users can read/write ONLY their own profile + watch events.
--   * Admins (profiles.role = 'admin') can read EVERYONE's data.
--   * This is enforced by RLS in the database, so it holds even if someone
--     opens /admin directly or calls the API by hand — a non-admin's queries
--     simply return nothing. The client-side route guard is only for UX.
-- ============================================================================

-- ---------- profiles ----------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text,
  display_name text,
  role         text not null default 'user',   -- 'user' | 'admin'
  plan         text not null default 'basic',   -- 'basic' | 'standard' | 'premium'
  created_at   timestamptz not null default now()
);

-- ---------- watch_events ----------
-- One row every time a user starts/progresses/finishes a trailer.
create table if not exists public.watch_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  movie_id    integer not null,
  movie_title text,
  poster_path text,
  event_type  text not null default 'play',    -- 'play' | 'progress' | 'complete'
  progress    numeric,                          -- 0..1
  created_at  timestamptz not null default now()
);

create index if not exists watch_events_user_idx    on public.watch_events (user_id);
create index if not exists watch_events_movie_idx    on public.watch_events (movie_id);
create index if not exists watch_events_created_idx  on public.watch_events (created_at desc);

-- ---------- auto-create a profile when a user signs up ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- helper: is the current user an admin? ----------
-- SECURITY DEFINER so it can read profiles without tripping RLS recursion.
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles     enable row level security;
alter table public.watch_events enable row level security;

-- profiles: read own, or all if admin
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select using (id = auth.uid() or public.is_admin());

-- profiles: users may update only their own row (role/plan changes should be
-- done by an admin via the service role, not the client)
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update using (id = auth.uid());

-- watch_events: a user inserts only their own events
drop policy if exists watch_events_insert on public.watch_events;
create policy watch_events_insert on public.watch_events
  for insert with check (user_id = auth.uid());

-- watch_events: read own, or all if admin
drop policy if exists watch_events_select on public.watch_events;
create policy watch_events_select on public.watch_events
  for select using (user_id = auth.uid() or public.is_admin());

-- ============================================================================
-- Make yourself an admin (run once, after you have signed up in the app):
--   update public.profiles set role = 'admin' where email = 'you@example.com';
-- ============================================================================
