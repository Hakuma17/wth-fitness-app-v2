-- RLS policies

-- USERS: user can see/update self; admins see all
drop policy if exists users_self_select on public.users;
create policy users_self_select on public.users
for select using (
  public.is_admin(auth.uid()) or id = auth.uid() or auth.jwt() ->> 'sub' = auth_user_id::text
);

drop policy if exists users_self_update on public.users;
create policy users_self_update on public.users
for update using (
  public.is_admin(auth.uid()) or id = auth.uid()
);

-- CLASSES: creator (instructor) can manage; enrolled students can read; admins all
drop policy if exists classes_select on public.classes;
create policy classes_select on public.classes
for select using (
  public.is_admin(auth.uid()) or created_by = auth.uid() or exists(
    select 1 from public.enrollments e where e.class_id = id and e.user_id = auth.uid()
  )
);

drop policy if exists classes_insert on public.classes;
create policy classes_insert on public.classes
for insert with check (
  exists(select 1 from public.users u where u.id = auth.uid() and u.role in ('instructor','admin'))
);

drop policy if exists classes_update on public.classes;
create policy classes_update on public.classes
for update using (
  public.is_admin(auth.uid()) or created_by = auth.uid()
);

-- ENROLLMENTS: user can read own enrollment; instructor of class can read; admin all
drop policy if exists enrollments_select on public.enrollments;
create policy enrollments_select on public.enrollments
for select using (
  public.is_admin(auth.uid()) or user_id = auth.uid() or exists(
    select 1 from public.classes c where c.id = class_id and c.created_by = auth.uid()
  )
);

drop policy if exists enrollments_insert on public.enrollments;
create policy enrollments_insert on public.enrollments
for insert with check (
  public.is_admin(auth.uid()) or user_id = auth.uid() or exists(
    select 1 from public.classes c where c.id = class_id and c.created_by = auth.uid()
  )
);

-- TEST_RECORDS: students see/manage own; instructor sees class-owned; admin all
drop policy if exists test_records_select on public.test_records;
create policy test_records_select on public.test_records
for select using (
  public.is_admin(auth.uid()) or user_id = auth.uid() or exists(
    select 1 from public.classes c where c.id = class_id and c.created_by = auth.uid()
  )
);

drop policy if exists test_records_insert on public.test_records;
create policy test_records_insert on public.test_records
for insert with check (
  public.is_admin(auth.uid()) or user_id = auth.uid() or exists(
    select 1 from public.classes c where c.id = class_id and c.created_by = auth.uid()
  )
);

drop policy if exists test_records_update on public.test_records;
create policy test_records_update on public.test_records
for update using (
  public.is_admin(auth.uid()) or user_id = auth.uid() or exists(
    select 1 from public.classes c where c.id = class_id and c.created_by = auth.uid()
  )
);

-- STANDARDS: read-only for all authenticated; write only instructor/admin
drop policy if exists standards_select on public.standards;
create policy standards_select on public.standards for select using (true);

drop policy if exists standards_insert on public.standards;
create policy standards_insert on public.standards for insert with check (
  exists(select 1 from public.users u where u.id = auth.uid() and u.role in ('instructor','admin'))
);

drop policy if exists standards_update on public.standards;
create policy standards_update on public.standards for update using (
  exists(select 1 from public.users u where u.id = auth.uid() and u.role in ('instructor','admin'))
);

-- ATTACHMENTS: tie to record visibility
drop policy if exists attachments_select on public.attachments;
create policy attachments_select on public.attachments
for select using (
  public.is_admin(auth.uid()) or exists (
    select 1 from public.test_records r where r.id = record_id and (
      r.user_id = auth.uid() or exists(select 1 from public.classes c where c.id = r.class_id and c.created_by = auth.uid())
    )
  )
);

drop policy if exists attachments_insert on public.attachments;
create policy attachments_insert on public.attachments
for insert with check (
  public.is_admin(auth.uid()) or exists (
    select 1 from public.test_records r where r.id = record_id and (
      r.user_id = auth.uid() or exists(select 1 from public.classes c where c.id = r.class_id and c.created_by = auth.uid())
    )
  )
);

