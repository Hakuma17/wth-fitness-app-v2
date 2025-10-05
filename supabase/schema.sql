-- Schema for WTH Fitness App
create extension if not exists "uuid-ossp";

-- Users table mirrors auth.users with app role
create table if not exists public.users (
  id uuid primary key default uuid_generate_v4(),
  auth_user_id uuid unique,
  email text unique,
  full_name text,
  role text check (role in ('student','instructor','admin')) not null default 'student',
  sex text check (sex in ('male','female')),
  height_cm numeric,
  weight_kg numeric,
  date_of_birth date,
  created_at timestamp with time zone default now()
);

create table if not exists public.classes (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  term text,
  invite_code text unique,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamp with time zone default now()
);

create table if not exists public.enrollments (
  id uuid primary key default uuid_generate_v4(),
  class_id uuid references public.classes(id) on delete cascade,
  user_id uuid references public.users(id) on delete cascade,
  unique (class_id, user_id)
);

-- Test types
create table if not exists public.tests (
  id text primary key,
  name_th text not null,
  name_en text not null,
  unit text not null
);

-- Records
create table if not exists public.test_records (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  class_id uuid references public.classes(id) on delete set null,
  test_id text references public.tests(id) on delete cascade not null,
  value numeric not null,
  unit text not null,
  device_meta jsonb,
  taken_at timestamp with time zone default now()
);

-- Standards table
create table if not exists public.standards (
  id uuid primary key default uuid_generate_v4(),
  test_id text references public.tests(id) on delete cascade not null,
  sex text check (sex in ('male','female','any')) not null,
  age_min int not null,
  age_max int not null,
  min_value numeric not null,
  max_value numeric not null,
  rating text check (rating in ('Poor','Fair','Good','Very Good','Excellent')) not null,
  unit text not null
);

-- Attachments (files stored in Supabase Storage)
create table if not exists public.attachments (
  id uuid primary key default uuid_generate_v4(),
  record_id uuid references public.test_records(id) on delete cascade not null,
  path text not null,
  meta jsonb,
  created_at timestamp with time zone default now()
);

-- Helper function: check admin
create or replace function public.is_admin(uid uuid)
returns boolean language sql stable as $$
  select exists(
    select 1 from public.users u where u.id = uid and u.role = 'admin'
  );
$$;

alter table public.users enable row level security;
alter table public.classes enable row level security;
alter table public.enrollments enable row level security;
alter table public.test_records enable row level security;
alter table public.standards enable row level security;
alter table public.attachments enable row level security;

