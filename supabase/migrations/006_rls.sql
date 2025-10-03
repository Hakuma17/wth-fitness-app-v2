-- 006_rls.sql
-- Enable RLS for all tables and define policies

-- Helper: current user id from auth
create or replace function public.current_user_id()
returns uuid
language sql stable
as $$ select auth.uid() $$;

-- Enable RLS
alter table public.users enable row level security;
alter table public.classes enable row level security;
alter table public.enrollments enable row level security;
alter table public.test_rounds enable row level security;
alter table public.test_results enable row level security;
alter table public.standards enable row level security;

-- USERS: select/update self
drop policy if exists users_select_self on public.users;
create policy users_select_self on public.users
  for select using (id = public.current_user_id());

drop policy if exists users_update_self on public.users;
create policy users_update_self on public.users
  for update using (id = public.current_user_id());

-- CLASSES: select members or instructor; manage by instructor
-- Select if instructor or enrolled member
drop policy if exists classes_select_members on public.classes;
create policy classes_select_members on public.classes
  for select using (
    instructor_id = public.current_user_id()
    or exists (
      select 1 from public.enrollments e
      where e.class_id = classes.id and e.user_id = public.current_user_id()
    )
  );

-- Insert/update/delete only by instructor (creator/owner)
drop policy if exists classes_manage_instructor on public.classes;
create policy classes_manage_instructor on public.classes
  for all using (instructor_id = public.current_user_id())
  with check (instructor_id = public.current_user_id());

-- ENROLLMENTS: select members or instructor; manage by instructor
drop policy if exists enrollments_select_members on public.enrollments;
create policy enrollments_select_members on public.enrollments
  for select using (
    exists (
      select 1 from public.classes c
      where c.id = enrollments.class_id
        and (
          c.instructor_id = public.current_user_id()
          or exists (
            select 1 from public.enrollments e2
            where e2.class_id = enrollments.class_id
              and e2.user_id = public.current_user_id()
          )
        )
    )
  );

drop policy if exists enrollments_manage_instructor on public.enrollments;
create policy enrollments_manage_instructor on public.enrollments
  for all using (
    exists (
      select 1 from public.classes c
      where c.id = enrollments.class_id and c.instructor_id = public.current_user_id()
    )
  ) with check (
    exists (
      select 1 from public.classes c
      where c.id = enrollments.class_id and c.instructor_id = public.current_user_id()
    )
  );

-- TEST_ROUNDS: select members; manage by instructor
drop policy if exists rounds_select_members on public.test_rounds;
create policy rounds_select_members on public.test_rounds
  for select using (
    exists (
      select 1 from public.classes c
      left join public.enrollments e on e.class_id = c.id and e.user_id = public.current_user_id()
      where c.id = test_rounds.class_id
        and (
          c.instructor_id = public.current_user_id() or e.user_id is not null
        )
    )
  );

drop policy if exists rounds_manage_instructor on public.test_rounds;
create policy rounds_manage_instructor on public.test_rounds
  for all using (
    exists (
      select 1 from public.classes c
      where c.id = test_rounds.class_id and c.instructor_id = public.current_user_id()
    )
  ) with check (
    exists (
      select 1 from public.classes c
      where c.id = test_rounds.class_id and c.instructor_id = public.current_user_id()
    )
  );

-- TEST_RESULTS: select self or instructor of that class; insert only if member of that round’s class
drop policy if exists results_select_self_or_instructor on public.test_results;
create policy results_select_self_or_instructor on public.test_results
  for select using (
    -- self
    user_id = public.current_user_id()
    or
    -- class instructor for that round
    exists (
      select 1 from public.test_rounds r
      join public.classes c on c.id = r.class_id
      where r.id = test_results.round_id
        and c.instructor_id = public.current_user_id()
    )
  );

drop policy if exists results_insert_member on public.test_results;
create policy results_insert_member on public.test_results
  for insert with check (
    -- allow insert only if new.user_id is self AND self is member (enrolled) of the class of the round
    user_id = public.current_user_id()
    and exists (
      select 1 from public.test_rounds r
      join public.enrollments e on e.class_id = r.class_id and e.user_id = public.current_user_id()
      where r.id = test_results.round_id
    )
  );

drop policy if exists results_update_self_or_instructor on public.test_results;
create policy results_update_self_or_instructor on public.test_results
  for update using (
    -- self may update their own result
    user_id = public.current_user_id()
    or
    -- or class instructor
    exists (
      select 1 from public.test_rounds r
      join public.classes c on c.id = r.class_id
      where r.id = test_results.round_id
        and c.instructor_id = public.current_user_id()
    )
  );

-- STANDARDS: read-only for all authenticated users
drop policy if exists standards_read on public.standards;
create policy standards_read on public.standards for select using (true);
