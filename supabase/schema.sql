-- Supabase SQL Schema for CanYouCrackTheCase
-- Run this in the Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- User Profiles Table (for custom display names and avatars)
create table if not exists public.user_profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  display_name text not null,
  avatar_url text,
  elo_rating integer not null default 1000,
  total_sessions integer not null default 0,
  best_score integer not null default 0,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Game Sessions Table
create table if not exists public.game_sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  case_id text not null,
  case_title text not null,
  logic_score integer not null default 0,
  speed_score integer not null default 0,
  total_score integer not null default 0,
  filler_count integer not null default 0,
  silence_count integer not null default 0,
  transcript text,
  notes text,
  elo_change integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes
create index if not exists game_sessions_user_id_idx on public.game_sessions(user_id);
create index if not exists game_sessions_case_id_idx on public.game_sessions(case_id);
create index if not exists game_sessions_score_idx on public.game_sessions(total_score desc);
create index if not exists user_profiles_elo_idx on public.user_profiles(elo_rating desc);

-- Enable Row Level Security
alter table public.user_profiles enable row level security;
alter table public.game_sessions enable row level security;

-- User Profiles Policies
create policy "Users can view all profiles" 
  on public.user_profiles for select 
  using (true);

create policy "Users can update own profile" 
  on public.user_profiles for update 
  using (auth.uid() = id);

create policy "Users can insert own profile" 
  on public.user_profiles for insert 
  with check (auth.uid() = id);

-- Game Sessions Policies
create policy "Users can view all sessions" 
  on public.game_sessions for select 
  using (true);

create policy "Users can insert own sessions" 
  on public.game_sessions for insert 
  with check (auth.uid() = user_id);

-- Function to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.user_profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Case Cracker'),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to auto-create profile
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
