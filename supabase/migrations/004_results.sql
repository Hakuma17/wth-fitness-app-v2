-- 004_results.sql
-- Test results by user and round

create table if not exists public.test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  round_id uuid not null references public.test_rounds(id) on delete cascade,
  height_cm numeric(5,2),
  weight_kg numeric(6,2),
  sit_reach_cm numeric(5,2),
  grip_kg numeric(6,2),
  chair60_count integer,
  step3min_count integer,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_test_results_user on public.test_results(user_id);
create index if not exists idx_test_results_round on public.test_results(round_id);
