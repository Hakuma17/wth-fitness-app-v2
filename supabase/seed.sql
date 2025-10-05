-- Seed tests
insert into public.tests (id, name_th, name_en, unit) values
  ('bmi','ดัชนีมวลกาย','Body Mass Index','kg/m^2'),
  ('sit_and_reach','นั่งงอตัววัดความอ่อนตัว','Sit & Reach','cm'),
  ('hand_grip','แรงบีบมือ','Hand Grip Strength','kg'),
  ('chair_stand_60s','ลุกนั่งเก้าอี้ 60 วินาที','60-sec Chair Stand','reps'),
  ('step_test_3m','ก้าวขึ้นลง 3 นาที','3-min Step Test','bpm')
on conflict (id) do nothing;

-- Minimal sample standards (placeholder values; replace with official dataset)
insert into public.standards (test_id, sex, age_min, age_max, min_value, max_value, rating, unit) values
  ('bmi','any',19,59,0,18.49,'Poor','kg/m^2'),
  ('bmi','any',19,59,18.5,22.9,'Good','kg/m^2'),
  ('bmi','any',19,59,23,24.9,'Fair','kg/m^2'),
  ('bmi','any',19,59,25,29.9,'Poor','kg/m^2'),
  ('bmi','any',19,59,30,1000,'Poor','kg/m^2');

-- Demo users
insert into public.users (id, email, full_name, role, sex, height_cm, weight_kg, date_of_birth) values
  (uuid_generate_v4(),'student1@example.com','Student One','student','male',175,68,'2004-01-10'),
  (uuid_generate_v4(),'student2@example.com','Student Two','student','female',160,55,'2003-07-22'),
  (uuid_generate_v4(),'student3@example.com','Student Three','student','male',180,82,'2002-03-15'),
  (uuid_generate_v4(),'student4@example.com','Student Four','student','female',158,60,'2000-12-05'),
  (uuid_generate_v4(),'student5@example.com','Student Five','student','male',170,90,'1999-08-08'),
  (uuid_generate_v4(),'instructor@example.com','Instructor One','instructor','male',172,70,'1985-05-01'),
  (uuid_generate_v4(),'admin@example.com','Admin User','admin','female',165,58,'1980-02-20')
on conflict (email) do nothing;

-- One class with enrollments
insert into public.classes (id, name, term, invite_code, created_by) values
  (uuid_generate_v4(),'WTH 1/2568 A','1/2568','JOIN-A', (select id from public.users where email='instructor@example.com'))
on conflict do nothing;

insert into public.enrollments (class_id, user_id)
select c.id, u.id from public.classes c, public.users u
where c.name='WTH 1/2568 A' and u.role='student'
on conflict do nothing;

-- Sample test records
insert into public.test_records (user_id, class_id, test_id, value, unit)
select u.id, c.id, 'bmi', 22.4, 'kg/m^2' from public.users u, public.classes c where u.email='student1@example.com' and c.name='WTH 1/2568 A';

