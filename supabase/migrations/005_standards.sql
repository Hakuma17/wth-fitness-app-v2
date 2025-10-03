-- 005_standards.sql
-- Standards reference table for DPE metrics

create table if not exists public.standards (
  id bigserial primary key,
  metric text not null check (metric in ('bmi','sit_reach','grip','chair60','step3min')),
  gender text not null check (gender in ('male','female','any')),
  age_min int not null check (age_min >= 0),
  age_max int not null check (age_max >= age_min),
  level text not null check (level in ('excellent','good','average','low','very_low')),
  min_val numeric,
  max_val numeric
);

create index if not exists idx_standards_metric on public.standards(metric);
create index if not exists idx_standards_gender on public.standards(gender);
create index if not exists idx_standards_age on public.standards(age_min, age_max);
create index if not exists idx_standards_level on public.standards(level);
