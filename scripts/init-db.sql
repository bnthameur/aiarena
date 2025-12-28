-- AI Arena Database Schema
-- Run this in Supabase SQL Editor

-- Profiles table (extends auth.users)
create table if not exists public.profiles (
    id uuid references auth.users on delete cascade primary key,
    username text unique,
    avatar_url text,
    credits integer default 100,
    created_at timestamptz default now()
);

-- Jobs table for tracking generations
create table if not exists public.jobs (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles on delete cascade not null,
    type text not null check (type in ('image', 'video')),
    provider text not null,
    prompt text not null,
    status text default 'pending' check (status in ('pending', 'processing', 'completed', 'failed')),
    result_url text,
    error text,
    created_at timestamptz default now(),
    completed_at timestamptz
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;

-- Profiles policies
create policy "Users can view own profile"
    on public.profiles for select
    using (auth.uid() = id);

create policy "Users can update own profile"
    on public.profiles for update
    using (auth.uid() = id);

-- Jobs policies
create policy "Users can view own jobs"
    on public.jobs for select
    using (auth.uid() = user_id);

create policy "Users can create own jobs"
    on public.jobs for insert
    with check (auth.uid() = user_id);

-- Service role can update jobs (for worker)
create policy "Service role can update jobs"
    on public.jobs for update
    using (true);

-- Function to create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
    insert into public.profiles (id, username)
    values (new.id, new.raw_user_meta_data->>'username');
    return new;
end;
$$;

-- Trigger for new user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- Indexes for performance
create index if not exists idx_jobs_user_id on public.jobs(user_id);
create index if not exists idx_jobs_status on public.jobs(status);
create index if not exists idx_jobs_created_at on public.jobs(created_at desc);
