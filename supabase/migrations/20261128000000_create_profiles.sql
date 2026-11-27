-- SHORTLIST — Milestone 1 database foundation
-- Creates the minimal `profiles` table connected to Supabase Auth.
--
-- Apply with the Supabase CLI (`supabase db push`) or paste into the
-- dashboard SQL editor. See docs/SUPABASE_SETUP.md.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'Public profile data for a SHORTLIST user. One row per auth.users record.';
comment on column public.profiles.full_name is
  'Display name, seeded from auth metadata at signup.';
comment on column public.profiles.avatar_url is
  'Optional avatar URL. Uploads are not part of Milestone 1.';

-- Row Level Security -------------------------------------------------------

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon, authenticated;
grant select, update on table public.profiles to authenticated;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- There is no role or privilege column in Milestone 1. Any future role column
-- must be writable only by trusted server-side code, never by the client.

-- updated_at -----------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- Profile creation on signup ------------------------------------------------
-- SECURITY DEFINER is required to write to public.profiles from the
-- auth.users trigger. The search path is pinned to an empty value and every
-- object is schema-qualified.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
