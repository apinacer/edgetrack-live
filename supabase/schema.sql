-- supabase/schema.sql
-- Run this in the Supabase SQL editor (Dashboard -> SQL Editor -> New query -> paste -> Run).
-- MVP schema: a single bets table with row-level security so each user only sees their own bets.

create extension if not exists "uuid-ossp";

create table if not exists public.bets (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references auth.users (id) on delete cascade,
  event         text not null,
  league        text not null default '',
  sport         text not null default '',
  selection     text not null,
  market_type   text not null default 'moneyline',
  book          text not null default '',
  odds_placed   numeric not null,          -- American odds
  odds_closing  numeric,                   -- null until graded
  stake         numeric not null check (stake > 0),
  result        text not null default 'pending'
                check (result in ('pending','win','loss','push','void')),
  clv_percentage numeric,
  clv_grade     text check (clv_grade in ('A','B','C','D','F')),
  pnl           numeric,
  notes         text,
  placed_at     timestamptz not null default now(),
  graded_at     timestamptz
);

create index if not exists bets_user_idx on public.bets (user_id, placed_at desc);

-- Row Level Security: users can only touch their own rows.
alter table public.bets enable row level security;

create policy "bets are viewable by owner"
  on public.bets for select
  using (auth.uid() = user_id);

create policy "bets are insertable by owner"
  on public.bets for insert
  with check (auth.uid() = user_id);

create policy "bets are updatable by owner"
  on public.bets for update
  using (auth.uid() = user_id);

create policy "bets are deletable by owner"
  on public.bets for delete
  using (auth.uid() = user_id);

-- V1 expansion tables (run later when you outgrow the MVP):
--   bankrolls, books, user_books, events, closing_line_snapshots, kelly_sessions
-- See README for the full ERD.
