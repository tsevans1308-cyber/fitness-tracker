-- Run this in your Supabase SQL Editor to set up the schema

-- ── checkins ────────────────────────────────────────────────────────────────
create table if not exists public.checkins (
  id            uuid primary key default gen_random_uuid(),
  date          date not null unique,
  weight_kg     numeric(5,2),
  sleep_score   smallint,
  calories      smallint,
  protein_g     smallint,
  trained       boolean default false,
  session_type  text,
  cardio_mins   smallint,
  cardio_speed  numeric(4,1),
  cardio_incline numeric(4,1),
  energy_level  smallint,
  notes         text,
  phase         smallint default 1,
  -- Meal tracking
  meals_json        jsonb,
  supplements_json  jsonb,
  holistic_json     jsonb,
  -- Macro targets & actuals
  macro_target_p  smallint,
  macro_target_c  smallint,
  macro_target_f  smallint,
  macro_actual_p  smallint,
  macro_actual_c  smallint,
  macro_actual_f  smallint,
  created_at    timestamptz default now()
);

-- ── lifts ────────────────────────────────────────────────────────────────────
create table if not exists public.lifts (
  id            uuid primary key default gen_random_uuid(),
  checkin_date  date not null,
  lift_name     text not null,
  weight_kg     numeric(6,2) not null,
  sets          smallint not null,
  reps          smallint not null,
  volume        numeric generated always as (weight_kg * sets * reps) stored,
  created_at    timestamptz default now()
);

-- ── prs ──────────────────────────────────────────────────────────────────────
create table if not exists public.prs (
  lift_name         text primary key,
  best_weight_kg    numeric(6,2),
  best_volume       numeric,
  best_weight_date  date,
  best_volume_date  date,
  updated_at        timestamptz default now()
);

-- ── Row Level Security ────────────────────────────────────────────────────────
-- For single-user use without auth, leave RLS off.
-- For multi-user or auth-gated use, enable RLS and add policies:

-- alter table public.checkins enable row level security;
-- create policy "own rows" on public.checkins for all using (true);

-- alter table public.lifts enable row level security;
-- create policy "own rows" on public.lifts for all using (true);

-- alter table public.prs enable row level security;
-- create policy "own rows" on public.prs for all using (true);
