-- ============================================================
-- Expense Dashboard — Supabase schema
-- Run this in Supabase SQL editor (Project > SQL Editor > New query)
-- ============================================================

-- 1. Categories (Home, Gas, Security, Videos, Games, Papers, Shops, Travel, Service...)
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  icon text not null default 'faTag',       -- fontawesome icon key, see lib/icons.ts
  color text not null default '#F6A623',    -- hex used for icon badge background
  created_at timestamptz not null default now()
);

-- 2. Expenses / transactions
create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  category_id uuid references categories(id) on delete set null,
  title text not null,
  amount numeric(12,2) not null,
  status text not null default 'successful' check (status in ('successful','pending','failed')),
  occurred_at date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

-- 3. Cards (ATM/bank cards shown on dashboard)
create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  label text not null default 'EUR',
  holder_name text not null,
  last4 text not null,
  balance numeric(12,2) not null default 0,
  gradient_from text not null default '#FF4FA3',
  gradient_to text not null default '#7B4FE0',
  created_at timestamptz not null default now()
);

-- 4. Wallets / current balance (one row per user is enough, kept as table for history)
create table if not exists balances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  total_expense numeric(12,2) not null default 0,
  recorded_at date not null default current_date
);

-- ------------------------------------------------------------
-- Indexes
-- ------------------------------------------------------------
create index if not exists idx_expenses_user_date on expenses(user_id, occurred_at desc);
create index if not exists idx_expenses_category on expenses(category_id);

-- ------------------------------------------------------------
-- Row Level Security — every user only sees their own rows
-- ------------------------------------------------------------
alter table categories enable row level security;
alter table expenses enable row level security;
alter table cards enable row level security;
alter table balances enable row level security;

create policy "categories_owner" on categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "expenses_owner" on expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "cards_owner" on cards
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "balances_owner" on balances
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ------------------------------------------------------------
-- Handy view: this week's spend per weekday (used by the bar chart)
-- ------------------------------------------------------------
create or replace view weekly_spend as
select
  user_id,
  to_char(occurred_at, 'Dy') as day_label,
  extract(dow from occurred_at) as dow,
  sum(amount) as total
from expenses
where occurred_at >= date_trunc('week', current_date)
group by user_id, day_label, dow
order by dow;
