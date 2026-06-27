-- ════════════════════════════════════════
-- VAYA — Supabase Database Schema
-- Run this entire file in: Supabase Dashboard → SQL Editor → New Query → Run
-- ════════════════════════════════════════

-- Profiles table (extends Supabase's built-in auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  name text,
  email text,
  preferred_language text default 'English',
  assistant_choice text default 'aria',
  subscription_tier text default 'free',
  created_at timestamp with time zone default now()
);

-- Health entries
create table health_entries (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  type text not null,
  value text not null,
  notes text,
  created_at timestamp with time zone default now()
);

-- Finance transactions
create table finance_transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  amount numeric not null,
  currency text default 'USD',
  category text not null, -- 'income' | 'expense' | 'savings'
  note text,
  created_at timestamp with time zone default now()
);

-- Goals
create table goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  progress int default 0,
  status text default 'active', -- 'active' | 'completed' | 'paused'
  created_at timestamp with time zone default now()
);

-- Translator daily usage tracking
create table translator_usage (
  user_id uuid references auth.users on delete cascade primary key,
  daily_count int default 0,
  last_reset_date date default current_date,
  total_lifetime int default 0
);

-- AI conversation history
create table ai_messages (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  sender text not null, -- 'user' | 'assistant'
  assistant_used text not null, -- 'aria' | 'nova'
  text text not null,
  created_at timestamp with time zone default now()
);

-- ════════════════════════════════════════
-- ROW LEVEL SECURITY — the Supabase equivalent of Firestore rules.
-- Without this, ANYONE could read everyone's data. This is the most
-- important part of this entire file.
-- ════════════════════════════════════════

alter table profiles enable row level security;
alter table health_entries enable row level security;
alter table finance_transactions enable row level security;
alter table goals enable row level security;
alter table translator_usage enable row level security;
alter table ai_messages enable row level security;

-- Each policy says: "you may only touch rows where user_id = your own id"

create policy "Users manage their own profile" on profiles
  for all using (auth.uid() = id);

create policy "Users manage their own health entries" on health_entries
  for all using (auth.uid() = user_id);

create policy "Users manage their own transactions" on finance_transactions
  for all using (auth.uid() = user_id);

create policy "Users manage their own goals" on goals
  for all using (auth.uid() = user_id);

create policy "Users manage their own translator usage" on translator_usage
  for all using (auth.uid() = user_id);

create policy "Users manage their own AI messages" on ai_messages
  for all using (auth.uid() = user_id);

-- ════════════════════════════════════════
-- Auto-create a profile row whenever someone signs up
-- ════════════════════════════════════════

create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
