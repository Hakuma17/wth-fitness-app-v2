-- 003_rounds.sql
-- Test rounds per class

create table if not exists public.test_rounds (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  label text not null,
  test_date date not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_test_rounds_class on public.test_rounds(class_id);
create index if not exists idx_test_rounds_date on public.test_rounds(test_date);
