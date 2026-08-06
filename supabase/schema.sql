-- Church Poster Generator AI — Supabase schema
-- Run in the Supabase SQL editor

create extension if not exists "pgcrypto";

create type public.user_role as enum ('user', 'admin');
create type public.app_language as enum ('en', 'ta', 'nl');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role public.user_role not null default 'user',
  preferred_language public.app_language not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text not null default '',
  thumbnail_url text,
  canvas_json jsonb not null,
  languages public.app_language[] not null default array['en']::public.app_language[],
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  folder_id uuid references public.folders(id) on delete set null,
  title text not null,
  template_id uuid references public.templates(id) on delete set null,
  language public.app_language not null default 'en',
  canvas_json jsonb not null,
  thumbnail_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.backgrounds (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'general',
  url text not null,
  thumbnail_url text not null,
  tags text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.fonts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  family text not null,
  category text not null,
  url text,
  is_active boolean not null default true,
  supports_tamil boolean not null default false
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.folders enable row level security;
alter table public.posters enable row level security;
alter table public.templates enable row level security;
alter table public.backgrounds enable row level security;
alter table public.fonts enable row level security;
alter table public.analytics_events enable row level security;

create policy "Profiles are viewable by owner or admin"
  on public.profiles for select
  using (
    auth.uid() = id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Folders by owner"
  on public.folders for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Posters by owner"
  on public.posters for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Templates readable by authenticated users"
  on public.templates for select
  to authenticated
  using (is_active = true or exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  ));

create policy "Templates managed by admin"
  on public.templates for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Backgrounds readable"
  on public.backgrounds for select
  to authenticated
  using (is_active = true or exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  ));

create policy "Fonts readable"
  on public.fonts for select
  to authenticated
  using (is_active = true);

create policy "Analytics insert by authenticated"
  on public.analytics_events for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Analytics read by admin"
  on public.analytics_events for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Storage buckets (run after enabling Storage)
-- insert into storage.buckets (id, name, public) values ('posters', 'posters', true);
-- insert into storage.buckets (id, name, public) values ('logos', 'logos', true);
-- insert into storage.buckets (id, name, public) values ('backgrounds', 'backgrounds', true);
