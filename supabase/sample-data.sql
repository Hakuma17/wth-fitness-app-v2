-- Sample student data (10 Thai students)
-- Run this AFTER creating the main database schema

-- Note: These are sample UUIDs. In real application, these would be generated when users sign up through auth
-- You may need to adjust the UUIDs or create actual auth users first

INSERT INTO students (id, student_id, first_name, last_name, student_number, section, semester, academic_year, email) VALUES
  ('11111111-1111-1111-1111-111111111111', '65001234567', 'สมชาย', 'ใจดี', 1, '01', '1', '2567', 'somchai.j@mail.rmutt.ac.th'),
  ('22222222-2222-2222-2222-222222222222', '65001234568', 'สมหญิง', 'รักเรียน', 2, '01', '1', '2567', 'somying.r@mail.rmutt.ac.th'),
  ('33333333-3333-3333-3333-333333333333', '65001234569', 'วิชัย', 'มานะดี', 3, '01', '1', '2567', 'wichai.m@mail.rmutt.ac.th'),
  ('44444444-4444-4444-4444-444444444444', '65001234570', 'พรรณี', 'สุขใส', 4, '01', '1', '2567', 'pannee.s@mail.rmutt.ac.th'),
  ('55555555-5555-5555-5555-555555555555', '65001234571', 'กิตติ', 'เจริญดี', 5, '01', '1', '2567', 'kitti.j@mail.rmutt.ac.th'),
  ('66666666-6666-6666-6666-666666666666', '65001234572', 'นิตยา', 'มั่นคง', 6, '02', '1', '2567', 'nitaya.m@mail.rmutt.ac.th'),
  ('77777777-7777-7777-7777-777777777777', '65001234573', 'ประเสริฐ', 'ดีใจ', 7, '02', '1', '2567', 'prasert.d@mail.rmutt.ac.th'),
  ('88888888-8888-8888-8888-888888888888', '65001234574', 'มาลัย', 'งดงาม', 8, '02', '1', '2567', 'malai.n@mail.rmutt.ac.th'),
  ('99999999-9999-9999-9999-999999999999', '65001234575', 'อานันท์', 'สบายดี', 9, '02', '1', '2567', 'anan.s@mail.rmutt.ac.th'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '65001234576', 'วารี', 'ใสสะอาด', 10, '02', '1', '2567', 'waree.i@mail.rmutt.ac.th')
ON CONFLICT (student_id) DO NOTHING;

-- Sample test results for some students
INSERT INTO test_results (student_id, test_type, completed, height, weight, bmi_value, bmi_category, score, assessment_level) VALUES
  -- Student 1: Completed BMI test
  ('11111111-1111-1111-1111-111111111111', 'bmi', true, 170.0, 65.0, 22.49, 'normal', 85.0, 'good'),
  
  -- Student 1: Completed sit-reach test
  ('11111111-1111-1111-1111-111111111111', 'sit-reach', true, null, null, null, null, 15.5, 'average'),
  
  -- Student 2: Completed BMI test
  ('22222222-2222-2222-2222-222222222222', 'bmi', true, 165.0, 55.0, 20.20, 'normal', 90.0, 'excellent'),
  
  -- Student 3: Completed BMI and hand grip
  ('33333333-3333-3333-3333-333333333333', 'bmi', true, 175.0, 70.0, 22.86, 'normal', 80.0, 'good'),
  ('33333333-3333-3333-3333-333333333333', 'hand-grip', true, null, null, null, null, 35.5, 'good'),
  
  -- Student 4: Completed all tests
  ('44444444-4444-4444-4444-444444444444', 'bmi', true, 160.0, 50.0, 19.53, 'normal', 95.0, 'excellent'),
  ('44444444-4444-4444-4444-444444444444', 'sit-reach', true, null, null, null, null, 18.0, 'good'),
  ('44444444-4444-4444-4444-444444444444', 'hand-grip', true, null, null, null, null, 28.0, 'average'),
  ('44444444-4444-4444-4444-444444444444', 'chair-stand', true, null, null, null, null, 15.0, 'good'),
  ('44444444-4444-4444-4444-444444444444', 'step-test', true, null, null, null, null, 85.0, 'good')
ON CONFLICT DO NOTHING;

-- Sample incomplete test results (started but not completed)
INSERT INTO test_results (student_id, test_type, completed) VALUES
  ('55555555-5555-5555-5555-555555555555', 'bmi', false),
  ('66666666-6666-6666-6666-666666666666', 'bmi', false),
  ('77777777-7777-7777-7777-777777777777', 'sit-reach', false)
ON CONFLICT DO NOTHING;