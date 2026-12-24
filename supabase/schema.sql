-- =========================================================
-- My Little Daybook — Supabase Schema & Row Level Security
-- =========================================================

-- 1. Profiles Table (1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  profile_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can delete their own profile"
  on public.profiles for delete
  using (auth.uid() = id);

-- 2. Planner Snapshots Table (Private user-scoped planner data)
create table if not exists public.planner_snapshots (
  user_id uuid primary key references auth.users (id) on delete cascade,
  snapshot_data jsonb not null default '{}'::jsonb,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.planner_snapshots enable row level security;

create policy "Users can view their own planner snapshot"
  on public.planner_snapshots for select
  using (auth.uid() = user_id);

create policy "Users can insert their own planner snapshot"
  on public.planner_snapshots for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own planner snapshot"
  on public.planner_snapshots for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own planner snapshot"
  on public.planner_snapshots for delete
  using (auth.uid() = user_id);
